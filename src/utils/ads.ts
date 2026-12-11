import {
  INTERSTITIAL_EVERY_N_SAVES,
  interstitialAdUnitId,
} from '@/config/adsConfig';

type AdsModule = typeof import('react-native-google-mobile-ads');

let adsModule: AdsModule | null | undefined;
let interstitial: ReturnType<
  AdsModule['InterstitialAd']['createForAdRequest']
> | null = null;
let initialized = false;

function getAds(): AdsModule | null {
  if (adsModule !== undefined) return adsModule;
  try {
    // Native — requires Dev Client / EAS (not Expo Go)
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    adsModule = require('react-native-google-mobile-ads') as AdsModule;
  } catch {
    adsModule = null;
  }
  return adsModule;
}

export async function initAds(): Promise<void> {
  if (initialized) return;
  const ads = getAds();
  if (!ads) return;
  try {
    await ads.default().initialize();
    initialized = true;
    preloadInterstitial();
  } catch {
    /* never block app */
  }
}

export function preloadInterstitial(): void {
  const ads = getAds();
  if (!ads || !interstitialAdUnitId) {
    interstitial = null;
    return;
  }
  try {
    interstitial = ads.InterstitialAd.createForAdRequest(interstitialAdUnitId, {
      requestNonPersonalizedAdsOnly: true,
    });
    interstitial.load();
  } catch {
    interstitial = null;
  }
}

/**
 * After a successful save only. Every INTERSTITIAL_EVERY_N_SAVES saves.
 * Ad failures never throw / never block UX.
 */
export async function maybeShowInterstitial(saveCount: number): Promise<void> {
  if (!interstitialAdUnitId) return;
  if (saveCount % INTERSTITIAL_EVERY_N_SAVES !== 0) {
    return;
  }
  const ads = getAds();
  if (!ads || !interstitial) {
    preloadInterstitial();
    return;
  }
  try {
    if (interstitial.loaded) {
      await interstitial.show();
    }
  } catch {
    /* ignore */
  } finally {
    preloadInterstitial();
  }
}

export function isAdsNativeAvailable(): boolean {
  return getAds() !== null;
}
