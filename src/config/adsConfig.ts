import { TestIds } from 'react-native-google-mobile-ads';

/**
 * AdMob unit IDs for banners / interstitials.
 *
 * - `__DEV__`: always Google official TestIds (never fake IDs).
 * - Release: read EXPO_PUBLIC_ADMOB_BANNER_ID / EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID.
 *   If a release env var is missing, that unit is disabled (null) — no TestIds fallback.
 *
 * Native AdMob App ID (APPLICATION_ID) is configured in app.json under
 * plugins → react-native-google-mobile-ads → androidAppId / iosAppId.
 */

export const INTERSTITIAL_EVERY_N_SAVES = 2;

function readReleaseUnitId(
  envValue: string | undefined,
  label: string,
): string | null {
  const trimmed = envValue?.trim();
  if (!trimmed) {
    console.warn(
      `[QuickScan Ads] Missing ${label} in release build — unit disabled (no test-ID fallback).`,
    );
    return null;
  }
  return trimmed;
}

export const bannerAdUnitId: string | null = __DEV__
  ? TestIds.BANNER
  : readReleaseUnitId(
      process.env.EXPO_PUBLIC_ADMOB_BANNER_ID,
      'EXPO_PUBLIC_ADMOB_BANNER_ID',
    );

export const interstitialAdUnitId: string | null = __DEV__
  ? TestIds.INTERSTITIAL
  : readReleaseUnitId(
      process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID,
      'EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID',
    );
