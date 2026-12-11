import { useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { ActionButton } from '@/components/ActionButton';
import { ensureImagePickerPermission } from '@/utils/permissions';
import { mergeFilesToPdf } from '@/utils/pdf';
import { saveMergedPdf } from '@/utils/saveDocument';
import type { MergeItem } from '@/types';
import { colors } from '@/constants/colors';
import { uiTexts } from '@/constants/uiTexts';

function guessKind(mime?: string | null, name?: string): 'image' | 'pdf' {
  const m = (mime ?? '').toLowerCase();
  const n = (name ?? '').toLowerCase();
  if (m.includes('pdf') || n.endsWith('.pdf')) return 'pdf';
  return 'image';
}

export default function MergeScreen() {
  const [items, setItems] = useState<MergeItem[]>([]);
  const [busy, setBusy] = useState(false);

  const addFromImages = async () => {
    const ok = await ensureImagePickerPermission();
    if (!ok) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsMultipleSelection: true,
      mediaTypes: ['images'],
      quality: 1,
    });
    if (result.canceled) return;
    const mapped: MergeItem[] = result.assets.map((a, i) => ({
      id: `img-${Date.now()}-${i}`,
      uri: a.uri,
      name: a.fileName ?? uiTexts.photoFallbackName(i + 1),
      mimeType: a.mimeType,
      kind: 'image',
    }));
    setItems((prev) => [...prev, ...mapped]);
  };

  const addFromFiles = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      multiple: true,
      type: ['image/*', 'application/pdf'],
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;
    const mapped: MergeItem[] = result.assets.map((a, i) => ({
      id: `file-${Date.now()}-${i}`,
      uri: a.uri,
      name: a.name,
      mimeType: a.mimeType,
      kind: guessKind(a.mimeType, a.name),
    }));
    setItems((prev) => [...prev, ...mapped]);
  };

  const move = (index: number, dir: -1 | 1) => {
    setItems((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      const tmp = next[index];
      next[index] = next[target];
      next[target] = tmp;
      return next;
    });
  };

  const remove = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const merge = async () => {
    if (items.length < 2) {
      Alert.alert(uiTexts.notEnoughFilesTitle, uiTexts.notEnoughFilesMessage);
      return;
    }
    setBusy(true);
    try {
      const pdfUri = await mergeFilesToPdf(
        items.map((i) => ({ uri: i.uri, kind: i.kind })),
      );
      const doc = await saveMergedPdf(pdfUri, items.length);
      if (doc) {
        setItems([]);
        router.replace('/documents');
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : uiTexts.unknownError;
      Alert.alert(uiTexts.mergeErrorTitle, message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <Text style={styles.intro}>{uiTexts.mergeIntro}</Text>

      <View style={styles.pickRow}>
        <ActionButton
          label={uiTexts.fromGallery}
          variant="secondary"
          onPress={() => {
            void addFromImages();
          }}
          style={styles.pickBtn}
        />
        <ActionButton
          label={uiTexts.filesPdf}
          variant="secondary"
          onPress={() => {
            void addFromFiles();
          }}
          style={styles.pickBtn}
        />
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          items.length === 0 ? styles.emptyWrap : styles.list
        }
        ListEmptyComponent={
          <Text style={styles.empty}>{uiTexts.noFilesYet}</Text>
        }
        renderItem={({ item, index }) => (
          <View style={styles.item}>
            {item.kind === 'image' ? (
              <Image source={{ uri: item.uri }} style={styles.thumb} />
            ) : (
              <View style={[styles.thumb, styles.pdfThumb]}>
                <Text style={styles.pdfLabel}>PDF</Text>
              </View>
            )}
            <View style={styles.meta}>
              <Text numberOfLines={2} style={styles.name}>
                {index + 1}. {item.name}
              </Text>
              <View style={styles.itemActions}>
                <Pressable
                  onPress={() => move(index, -1)}
                  style={styles.smallBtn}
                >
                  <Text style={styles.smallBtnText}>↑</Text>
                </Pressable>
                <Pressable
                  onPress={() => move(index, 1)}
                  style={styles.smallBtn}
                >
                  <Text style={styles.smallBtnText}>↓</Text>
                </Pressable>
                <Pressable
                  onPress={() => remove(item.id)}
                  style={[styles.smallBtn, styles.removeBtn]}
                >
                  <Text style={[styles.smallBtnText, { color: colors.danger }]}>
                    {uiTexts.delete}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />

      <ActionButton
        label={uiTexts.mergeIntoOne}
        onPress={() => {
          void merge();
        }}
        loading={busy}
        disabled={items.length < 2}
        style={styles.mergeBtn}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  intro: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
    marginBottom: 14,
  },
  pickRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  pickBtn: { flex: 1 },
  list: { gap: 10, paddingBottom: 16 },
  emptyWrap: { flexGrow: 1, justifyContent: 'center' },
  empty: {
    fontFamily: 'DMSans_400Regular',
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 14,
  },
  item: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: {
    width: 56,
    height: 72,
    borderRadius: 8,
    backgroundColor: colors.border,
  },
  pdfThumb: { alignItems: 'center', justifyContent: 'center' },
  pdfLabel: { fontFamily: 'DMSans_700Bold', color: colors.primary },
  meta: { flex: 1, justifyContent: 'space-between' },
  name: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: colors.text,
  },
  itemActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  smallBtn: {
    minHeight: 40,
    minWidth: 44,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtn: {
    backgroundColor: colors.dangerBg,
    borderColor: colors.danger,
  },
  smallBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    color: colors.primaryDark,
    fontSize: 14,
  },
  mergeBtn: { marginTop: 8, marginBottom: 8 },
});
