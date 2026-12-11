import { TestIds } from 'react-native-google-mobile-ads';

/**
 * AdMob unit IDs + feature flags.
 *
 * - `__DEV__`: always Google official TestIds (never fake IDs).
 * - Release: EXPO_PUBLIC_ADMOB_BANNER_ID / EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID.
 *   Missing release env → that unit disabled (null), no TestIds fallback.
 * - ADS_ENABLED: future “remove ads” purchase; when false, skip all ad code paths.
 *
 * Native App ID: app.json → plugins → react-native-google-mobile-ads → androidAppId.
 */

/** Master switch — set false after IAP “remove ads”. */
export const ADS_ENABLED = true;

export const INTERSTITIAL_EVERY_N_SAVES = 2;
/** Minimum gap between interstitial shows (ms). */
export const INTERSTITIAL_MIN_INTERVAL_MS = 90_000;
/** Backoff after interstitial load ERROR: first retry, then cap. */
export const INTERSTITIAL_ERROR_BACKOFF_MS = [15_000, 60_000] as const;

function readReleaseUnitId(
  envValue: string | undefined,
  label: string,
): string | null {
  if (!ADS_ENABLED) return null;
  const trimmed = envValue?.trim();
  if (!trimmed) {
    console.warn(
      `[QuickScan Ads] Missing ${label} in release build — unit disabled (no test-ID fallback).`,
    );
    return null;
  }
  return trimmed;
}

export const bannerAdUnitId: string | null = !ADS_ENABLED
  ? null
  : __DEV__
    ? TestIds.BANNER
    : readReleaseUnitId(
        process.env.EXPO_PUBLIC_ADMOB_BANNER_ID,
        'EXPO_PUBLIC_ADMOB_BANNER_ID',
      );

export const interstitialAdUnitId: string | null = !ADS_ENABLED
  ? null
  : __DEV__
    ? TestIds.INTERSTITIAL
    : readReleaseUnitId(
        process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID,
        'EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID',
      );
