import { TestIds } from 'react-native-google-mobile-ads';

/**
 * Central AdMob unit IDs.
 * Development / preview: always Google official TestIds.
 * App IDs for the native SDK: app.json plugin (TEST App IDs until release).
 */

// TODO: Wklej produkcyjne ID z Google AdMob
const PROD_BANNER_AD_UNIT_ID = 'ca-app-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy';
// TODO: Wklej produkcyjne ID z Google AdMob
const PROD_INTERSTITIAL_AD_UNIT_ID = 'ca-app-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy';

export const bannerAdUnitId = __DEV__ ? TestIds.BANNER : PROD_BANNER_AD_UNIT_ID;

export const interstitialAdUnitId = __DEV__
  ? TestIds.INTERSTITIAL
  : PROD_INTERSTITIAL_AD_UNIT_ID;

/** Show interstitial after every N successful document saves */
export const INTERSTITIAL_EVERY_N_SAVES = 2;
