import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ADS_ENABLED, bannerAdUnitId } from '@/config/adsConfig';
import { colors } from '@/constants/colors';
import { uiTexts } from '@/constants/uiTexts';
import {
  areAdsAllowed,
  initAds,
  isAdsNativeAvailable,
} from '@/utils/ads';

type BannerAdComponent =
  typeof import('react-native-google-mobile-ads').BannerAd;
type BannerAdSizeValue =
  (typeof import('react-native-google-mobile-ads').BannerAdSize)[keyof typeof import('react-native-google-mobile-ads').BannerAdSize];

/**
 * Home bottom banner — ANCHORED_ADAPTIVE_BANNER, safe-area padding,
 * clear gap from action buttons (marginTop + Home content paddingBottom).
 */
export function BannerAdView() {
  const insets = useSafeAreaInsets();
  const [ready, setReady] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);
  const [Banner, setBanner] = useState<BannerAdComponent | null>(null);
  const [size, setSize] = useState<BannerAdSizeValue | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!ADS_ENABLED || !bannerAdUnitId || !isAdsNativeAvailable()) return;
    let cancelled = false;
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const ads =
        require('react-native-google-mobile-ads') as typeof import('react-native-google-mobile-ads');
      setBanner(() => ads.BannerAd);
      setSize(ads.BannerAdSize.ANCHORED_ADAPTIVE_BANNER);
      setReady(true);
    } catch {
      setReady(false);
      return;
    }

    void (async () => {
      await initAds();
      if (!cancelled) {
        setSdkReady(areAdsAllowed());
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const bottomPad = Math.max(insets.bottom, 8);

  if (!ADS_ENABLED || !bannerAdUnitId) {
    return <View style={{ height: bottomPad }} />;
  }

  if (!ready || !Banner || !size || failed || !sdkReady) {
    return (
      <View style={[styles.placeholder, { paddingBottom: bottomPad }]}>
        <Text style={styles.placeholderText}>
          {uiTexts.adPlaceholder} · {Platform.OS}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.wrap, { paddingBottom: bottomPad }]}>
      <Banner
        unitId={bannerAdUnitId}
        size={size}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdFailedToLoad={() => {
          setFailed(true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    marginTop: 16,
    minHeight: 54,
    paddingTop: 8,
  },
  placeholder: {
    minHeight: 54,
    marginTop: 16,
    paddingTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  placeholderText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: colors.textMuted,
  },
});
