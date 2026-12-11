import { useCallback } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/ActionButton';
import { BannerAdView } from '@/components/BannerAdView';
import { useDocuments } from '@/hooks/useDocuments';
import { colors } from '@/constants/colors';
import { uiTexts } from '@/constants/uiTexts';

export default function HomeScreen() {
  const { documents, refresh } = useDocuments();

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const recent = documents.slice(0, 5);

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <View style={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.brand}>{uiTexts.brand}</Text>
          <Text style={styles.tagline}>{uiTexts.tagline}</Text>
          <Text style={styles.sub}>{uiTexts.homeSubtitle}</Text>
        </View>

        <View style={styles.actions}>
          <ActionButton
            label={uiTexts.scan}
            onPress={() => router.push('/scan')}
            style={styles.primaryCta}
          />
          <ActionButton
            label={uiTexts.scannedDocuments}
            variant="secondary"
            onPress={() => router.push('/documents')}
          />
          <ActionButton
            label={uiTexts.mergeUpload}
            variant="secondary"
            onPress={() => router.push('/merge')}
          />
        </View>

        {recent.length > 0 ? (
          <View style={styles.recent}>
            <Text style={styles.recentTitle}>{uiTexts.recentDocuments}</Text>
            <FlatList
              data={recent}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recentList}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.recentItem}
                  onPress={() => router.push('/documents')}
                >
                  {item.thumbnailUri ? (
                    <Image
                      source={{ uri: item.thumbnailUri }}
                      style={styles.thumb}
                    />
                  ) : (
                    <View style={[styles.thumb, styles.thumbFallback]}>
                      <Text style={styles.thumbFallbackText}>PDF</Text>
                    </View>
                  )}
                  <Text numberOfLines={2} style={styles.recentName}>
                    {item.title}
                  </Text>
                </Pressable>
              )}
            />
          </View>
        ) : (
          <View style={styles.emptyHint}>
            <Text style={styles.emptyText}>{uiTexts.noRecentDocuments}</Text>
          </View>
        )}
      </View>
      <BannerAdView />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },
  hero: { marginBottom: 28, paddingTop: 12 },
  brand: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 36,
    color: colors.primaryDark,
    letterSpacing: -0.5,
  },
  tagline: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 18,
    color: colors.accent,
    marginTop: 4,
  },
  sub: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
    marginTop: 10,
    maxWidth: 340,
  },
  actions: { gap: 12 },
  primaryCta: { minHeight: 64 },
  recent: { marginTop: 28, flex: 1 },
  recentTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: colors.text,
    marginBottom: 12,
  },
  recentList: { gap: 12, paddingRight: 8 },
  recentItem: { width: 120 },
  thumb: {
    width: 120,
    height: 150,
    borderRadius: 10,
    backgroundColor: colors.border,
  },
  thumbFallback: { alignItems: 'center', justifyContent: 'center' },
  thumbFallbackText: {
    fontFamily: 'DMSans_700Bold',
    color: colors.primary,
  },
  recentName: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 6,
  },
  emptyHint: { marginTop: 32 },
  emptyText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
