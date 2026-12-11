import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ActionButton } from '@/components/ActionButton';
import { applyFilter, rotateImage } from '@/utils/imageFilters';
import { finalizeScanDocument } from '@/utils/saveDocument';
import type { DocumentFilter } from '@/types';
import { colors } from '@/constants/colors';
import { uiTexts } from '@/constants/uiTexts';

type FilterOption = { id: DocumentFilter; label: string };

/**
 * After ML Kit crop: rotate + filters only (persisted to JPEG before PDF).
 * Then Polish modal for another page.
 */
export default function EditScreen() {
  const params = useLocalSearchParams<{
    uri: string;
    pages?: string;
    pageIndex?: string;
  }>();

  const initialUri = Array.isArray(params.uri) ? params.uri[0] : params.uri;
  const existingPages = useMemo(
    () => (params.pages ? String(params.pages).split('|').filter(Boolean) : []),
    [params.pages],
  );
  const pageIndex = Number(params.pageIndex ?? existingPages.length + 1);

  const [uri, setUri] = useState(initialUri);
  const [filter, setFilter] = useState<DocumentFilter>('document');
  const [busy, setBusy] = useState(false);

  const FILTERS: FilterOption[] = useMemo(
    () => [
      { id: 'original', label: uiTexts.original },
      { id: 'document', label: uiTexts.documentFilter },
      { id: 'bw', label: uiTexts.bwFilter },
    ],
    [],
  );

  const onRotate = async (dir: 'left' | 'right') => {
    if (!uri) return;
    setBusy(true);
    try {
      const next = await rotateImage(uri, dir === 'left' ? -90 : 90);
      setUri(next);
    } finally {
      setBusy(false);
    }
  };

  const processPage = useCallback(async (): Promise<string> => {
    if (!uri) throw new Error(uiTexts.noPhotoToEdit);
    // Persist rotate (already in uri) + filter to a real file for PDF
    return applyFilter(uri, filter);
  }, [uri, filter]);

  const onConfirm = async () => {
    setBusy(true);
    try {
      const pageUri = await processPage();
      const allPages = [...existingPages, pageUri];

      Alert.alert(
        uiTexts.addAnotherPageTitle,
        uiTexts.addAnotherPageMessage,
        [
          {
            text: uiTexts.no,
            style: 'cancel',
            onPress: () => {
              void (async () => {
                setBusy(true);
                const doc = await finalizeScanDocument(allPages);
                setBusy(false);
                if (doc) router.replace('/documents');
              })();
            },
          },
          {
            text: uiTexts.yes,
            onPress: () => {
              router.replace({
                pathname: '/scan',
                params: {
                  pages: allPages.join('|'),
                  pageIndex: String(allPages.length + 1),
                },
              });
            },
          },
        ],
      );
    } catch (e) {
      const message = e instanceof Error ? e.message : uiTexts.editFailed;
      Alert.alert(uiTexts.editErrorTitle, message);
    } finally {
      setBusy(false);
    }
  };

  if (!initialUri) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{uiTexts.noPhotoToEdit}</Text>
        <ActionButton label={uiTexts.goBack} onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Text style={styles.pageBadge}>{uiTexts.page(pageIndex)}</Text>
      <View style={styles.previewWrap}>
        <Image source={{ uri }} style={styles.image} resizeMode="contain" />
        {busy ? (
          <View style={styles.busyOverlay}>
            <ActivityIndicator size="large" color={colors.primaryLight} />
          </View>
        ) : null}
      </View>

      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <Pressable
            key={f.id}
            onPress={() => setFilter(f.id)}
            style={[styles.filterChip, filter === f.id && styles.filterActive]}
          >
            <Text
              style={[
                styles.filterText,
                filter === f.id && styles.filterTextActive,
              ]}
            >
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.row}>
        <ActionButton
          label={uiTexts.rotateLeft}
          variant="secondary"
          onPress={() => {
            void onRotate('left');
          }}
          disabled={busy}
          style={styles.half}
        />
        <ActionButton
          label={uiTexts.rotateRight}
          variant="secondary"
          onPress={() => {
            void onRotate('right');
          }}
          disabled={busy}
          style={styles.half}
        />
      </View>

      <ActionButton
        label={uiTexts.confirm}
        onPress={() => {
          void onConfirm();
        }}
        loading={busy}
        style={styles.confirm}
      />
      <Text style={styles.note}>{uiTexts.editNote}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  error: {
    fontFamily: 'DMSans_500Medium',
    color: colors.danger,
    fontSize: 16,
  },
  pageBadge: {
    alignSelf: 'center',
    fontFamily: 'DMSans_700Bold',
    color: colors.primaryDark,
    marginBottom: 8,
    fontSize: 15,
  },
  previewWrap: {
    flex: 1,
    backgroundColor: '#111',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  image: { width: '100%', height: '100%' },
  busyOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filters: { flexDirection: 'row', gap: 8, marginTop: 14 },
  filterChip: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filterActive: {
    borderColor: colors.primary,
    backgroundColor: '#CCFBF1',
  },
  filterText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  filterTextActive: {
    color: colors.primaryDark,
    fontFamily: 'DMSans_700Bold',
  },
  row: { flexDirection: 'row', gap: 10, marginTop: 12 },
  half: { flex: 1 },
  confirm: { marginTop: 12 },
  note: {
    marginTop: 10,
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
