import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { bannerAdUnitId } from '@/config/adsConfig';
import { colors } from '@/constants/colors';
import { uiTexts } from '@/constants/uiTexts';
import { isAdsNativeAvailable } from '@/utils/ads';

type BannerAdComponent =
  typeof import('react-native-google-mobile-ads').BannerAd;
type BannerAdSizeValue =
  (typeof import('react-native-google-mobile-ads').BannerAdSize)[keyof typeof import('react-native-google-mobile-ads').BannerAdSize];

export function BannerAdView() {
  const [ready, setReady] = useState(false);
  const [Banner, setBanner] = useState<BannerAdComponent | null>(null);
  const [size, setSize] = useState<BannerAdSizeValue | null>(null);

  useEffect(() => {
    if (!bannerAdUnitId || !isAdsNativeAvailable()) return;
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const ads =
        require('react-native-google-mobile-ads') as typeof import('react-native-google-mobile-ads');
      setBanner(() => ads.BannerAd);
      setSize(ads.BannerAdSize.ANCHORED_ADAPTIVE_BANNER);
      setReady(true);
    } catch {
      setReady(false);
    }
  }, []);

  if (!bannerAdUnitId || !ready || !Banner || !size) {
    return (
      <View style={styles.placeholder}>
        <Text style={styles.placeholderText}>
          {uiTexts.adPlaceholder} · {Platform.OS}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <Banner
        unitId={bannerAdUnitId}
        size={size}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdFailedToLoad={() => {
          /* never block browsing */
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
    minHeight: 54,
  },
  placeholder: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingVertical: 8,
  },
  placeholderText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: colors.textMuted,
  },
});
