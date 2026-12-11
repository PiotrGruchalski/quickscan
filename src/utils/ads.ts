import {
  ADS_ENABLED,
  INTERSTITIAL_ERROR_BACKOFF_MS,
  INTERSTITIAL_EVERY_N_SAVES,
  INTERSTITIAL_MIN_INTERVAL_MS,
  interstitialAdUnitId,
} from '@/config/adsConfig';

type AdsModule = typeof import('react-native-google-mobile-ads');
type InterstitialInstance = ReturnType<
  AdsModule['InterstitialAd']['createForAdRequest']
>;

let adsModule: AdsModule | null | undefined;
let interstitial: InterstitialInstance | null = null;
let initialized = false;
let canRequestAds = false;
let lastInterstitialShownAt = 0;
let errorBackoffIndex = 0;
let reloadTimer: ReturnType<typeof setTimeout> | null = null;
let unsubscribeInterstitial: (() => void) | null = null;

function getAds(): AdsModule | null {
  if (adsModule !== undefined) return adsModule;
  try {
    // Native — Dev Client / EAS only (not Expo Go)
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    adsModule = require('react-native-google-mobile-ads') as AdsModule;
  } catch {
    adsModule = null;
  }
  return adsModule;
}

/**
 * UMP consent first, then Mobile Ads SDK init only if canRequestAds.
 * Consent / network failures never throw to callers (scan/merge/save stay usable).
 */
export async function initAds(): Promise<void> {
  if (!ADS_ENABLED || initialized) return;
  const ads = getAds();
  if (!ads) return;

  try {
    let consentInfo: { canRequestAds: boolean };
    try {
      consentInfo = await ads.AdsConsent.gatherConsent();
    } catch {
      // Offline / UMP form error — do not block the app; skip ads for now
      canRequestAds = false;
      return;
    }

    canRequestAds = consentInfo.canRequestAds === true;
    if (!canRequestAds) {
      return;
    }

    await ads.default().initialize();
    initialized = true;
    preloadInterstitial();
  } catch {
    canRequestAds = false;
    initialized = false;
  }
}

function clearReloadTimer(): void {
  if (reloadTimer) {
    clearTimeout(reloadTimer);
    reloadTimer = null;
  }
}

function scheduleInterstitialReload(delayMs: number): void {
  clearReloadTimer();
  reloadTimer = setTimeout(() => {
    reloadTimer = null;
    preloadInterstitial();
  }, delayMs);
}

function detachInterstitialListeners(): void {
  if (unsubscribeInterstitial) {
    unsubscribeInterstitial();
    unsubscribeInterstitial = null;
  }
}

/** Preload interstitial; attach CLOSED / ERROR → reload with backoff on error. */
export function preloadInterstitial(): void {
  if (!ADS_ENABLED || !canRequestAds || !initialized) {
    interstitial = null;
    return;
  }
  const ads = getAds();
  if (!ads || !interstitialAdUnitId) {
    interstitial = null;
    return;
  }

  try {
    detachInterstitialListeners();
    clearReloadTimer();

    const ad = ads.InterstitialAd.createForAdRequest(interstitialAdUnitId, {
      requestNonPersonalizedAdsOnly: true,
    });

    const unsubClosed = ad.addAdEventListener(ads.AdEventType.CLOSED, () => {
      errorBackoffIndex = 0;
      preloadInterstitial();
    });

    const unsubError = ad.addAdEventListener(ads.AdEventType.ERROR, () => {
      interstitial = null;
      const delay =
        INTERSTITIAL_ERROR_BACKOFF_MS[
          Math.min(errorBackoffIndex, INTERSTITIAL_ERROR_BACKOFF_MS.length - 1)
        ];
      errorBackoffIndex = Math.min(
        errorBackoffIndex + 1,
        INTERSTITIAL_ERROR_BACKOFF_MS.length - 1,
      );
      scheduleInterstitialReload(delay);
    });

    const unsubLoaded = ad.addAdEventListener(ads.AdEventType.LOADED, () => {
      errorBackoffIndex = 0;
    });

    unsubscribeInterstitial = () => {
      unsubClosed();
      unsubError();
      unsubLoaded();
    };

    interstitial = ad;
    ad.load();
  } catch {
    interstitial = null;
  }
}

/**
 * Call ONLY after a completed document save (scan PDF or merge).
 * Gates: every N saves AND ≥90s since last show. Never blocks UX.
 */
export async function maybeShowInterstitial(saveCount: number): Promise<void> {
  if (!ADS_ENABLED || !canRequestAds || !interstitialAdUnitId) return;
  if (saveCount % INTERSTITIAL_EVERY_N_SAVES !== 0) return;

  const now = Date.now();
  if (now - lastInterstitialShownAt < INTERSTITIAL_MIN_INTERVAL_MS) {
    return;
  }

  const ads = getAds();
  if (!ads || !interstitial) {
    preloadInterstitial();
    return;
  }

  try {
    if (!interstitial.loaded) {
      return;
    }
    lastInterstitialShownAt = now;
    await interstitial.show();
    // Reload is driven by AdEventType.CLOSED listener
  } catch {
    /* never block save UX — retry preload */
    preloadInterstitial();
  }
}

export function isAdsNativeAvailable(): boolean {
  return ADS_ENABLED && getAds() !== null;
}

export function areAdsAllowed(): boolean {
  return ADS_ENABLED && canRequestAds && initialized;
}

export type PrivacyActionResult = 'form' | 'local' | 'error';

/**
 * Privacy entry point: UMP privacy options form when required,
 * otherwise caller shows a short “processed locally” message.
 */
export async function openPrivacyOptions(): Promise<PrivacyActionResult> {
  if (!ADS_ENABLED) return 'local';
  const ads = getAds();
  if (!ads) return 'local';
  try {
    const info = await ads.AdsConsent.getConsentInfo();
    const required =
      info.privacyOptionsRequirementStatus ===
      ads.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
    if (required) {
      await ads.AdsConsent.showPrivacyOptionsForm();
      return 'form';
    }
    return 'local';
  } catch {
    return 'error';
  }
}
