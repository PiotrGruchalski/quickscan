import { useCallback } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ActionButton } from '@/components/ActionButton';
import { useDocuments } from '@/hooks/useDocuments';
import {
  exportPdfViaSaf,
  saveLocationLabel,
  shareFile,
} from '@/utils/saveDocument';
import type { SaveLocation } from '@/types';
import { colors } from '@/constants/colors';
import { uiTexts } from '@/constants/uiTexts';

export default function HistoryScreen() {
  const {
    documents,
    settings,
    loading,
    refresh,
    deleteDoc,
    updateSaveLocation,
  } = useDocuments();

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const confirmDelete = (id: string, title: string) => {
    Alert.alert(uiTexts.deleteDocumentTitle, `Usunąć „${title}”?`, [
      { text: uiTexts.cancel, style: 'cancel' },
      {
        text: uiTexts.delete,
        style: 'destructive',
        onPress: () => {
          void deleteDoc(id);
        },
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <View style={styles.settings}>
        <Text style={styles.settingsTitle}>{uiTexts.defaultSaveLocation}</Text>
        <View style={styles.seg}>
          {(['gallery', 'internal'] as SaveLocation[]).map((loc) => {
            const active = settings?.saveLocation === loc;
            return (
              <Pressable
                key={loc}
                onPress={() => {
                  void updateSaveLocation(loc);
                }}
                style={[styles.segBtn, active && styles.segActive]}
              >
                <Text style={[styles.segText, active && styles.segTextActive]}>
                  {saveLocationLabel(loc)}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.settingsHint}>{uiTexts.saveLocationHint}</Text>
      </View>

      {loading ? (
        <ActivityIndicator
          style={{ marginTop: 40 }}
          color={colors.primary}
          size="large"
        />
      ) : (
        <FlatList
          data={documents}
          keyExtractor={(item) => item.id}
          contentContainerStyle={
            documents.length === 0 ? styles.emptyContainer : styles.list
          }
          ListEmptyComponent={
            <Text style={styles.empty}>{uiTexts.noDocuments}</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.row}>
              {item.thumbnailUri ? (
                <Image
                  source={{ uri: item.thumbnailUri }}
                  style={styles.thumb}
                />
              ) : (
                <View style={[styles.thumb, styles.thumbFallback]}>
                  <Text style={styles.thumbLabel}>PDF</Text>
                </View>
              )}
              <View style={styles.meta}>
                <Text style={styles.title} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.sub}>
                  {item.pageCount}{' '}
                  {item.pageCount === 1
                    ? 'strona'
                    : item.pageCount < 5
                      ? 'strony'
                      : 'stron'}{' '}
                  · {new Date(item.createdAt).toLocaleString('pl-PL')}
                </Text>
                <View style={styles.actions}>
                  <ActionButton
                    label={uiTexts.share}
                    variant="secondary"
                    onPress={() => {
                      void shareFile(item.pdfUri);
                    }}
                    style={styles.actionBtn}
                  />
                  <ActionButton
                    label={uiTexts.exportSaf}
                    variant="secondary"
                    onPress={() => {
                      void exportPdfViaSaf(item.pdfUri, `${item.id}.pdf`);
                    }}
                    style={styles.actionBtn}
                  />
                </View>
                <ActionButton
                  label={uiTexts.delete}
                  variant="danger"
                  onPress={() => confirmDelete(item.id, item.title)}
                  style={{ marginTop: 8, minHeight: 44 }}
                />
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  settings: {
    padding: 16,
    backgroundColor: colors.surfaceElevated,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  settingsTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: colors.text,
    marginBottom: 10,
  },
  seg: { flexDirection: 'row', gap: 8 },
  segBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  segActive: {
    borderColor: colors.primary,
    backgroundColor: '#CCFBF1',
  },
  segText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: colors.textMuted,
  },
  segTextActive: {
    color: colors.primaryDark,
    fontFamily: 'DMSans_700Bold',
  },
  settingsHint: {
    marginTop: 10,
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  list: { padding: 16, gap: 12 },
  emptyContainer: { flexGrow: 1, justifyContent: 'center', padding: 32 },
  empty: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceElevated,
    borderRadius: 14,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: {
    width: 72,
    height: 96,
    borderRadius: 8,
    backgroundColor: colors.border,
  },
  thumbFallback: { alignItems: 'center', justifyContent: 'center' },
  thumbLabel: { fontFamily: 'DMSans_700Bold', color: colors.primary },
  meta: { flex: 1 },
  title: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: colors.text,
  },
  sub: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
    marginBottom: 10,
  },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: { flex: 1, minHeight: 44 },
});
