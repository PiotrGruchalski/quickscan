import * as MediaLibrary from 'expo-media-library/legacy';
import * as Sharing from 'expo-sharing';
import { Alert, Platform } from 'react-native';
import {
  EncodingType,
  StorageAccessFramework,
  readAsStringAsync,
  writeAsStringAsync,
} from 'expo-file-system/legacy';
import { localeTag, uiTexts } from '@/i18n';
import type { SaveLocation, StoredDocument } from '@/types';
import { createPdfFromImages, copyThumbnail } from '@/utils/pdf';
import {
  bumpSaveCount,
  loadSettings,
  upsertDocument,
} from '@/utils/storage';
import { ensureMediaLibraryPermission } from '@/utils/permissions';
import { maybeShowInterstitial } from '@/utils/ads';

const QUICKSCAN_ALBUM = 'QuickScan';

/**
 * PDF â†’ app documents only (never MediaLibrary).
 * Page images â†’ Gallery album when saveLocation === 'gallery'.
 */
export async function finalizeScanDocument(
  pageUris: string[],
): Promise<StoredDocument | null> {
  if (pageUris.length === 0) return null;

  try {
    const settings = await loadSettings();
    const id = `doc-${Date.now()}`;
    const title = uiTexts.documentTitle(
      new Date().toLocaleString(localeTag),
    );
    const pdfUri = await createPdfFromImages(pageUris, `${id}.pdf`);
    const thumbnailUri = await copyThumbnail(pageUris[0], id);

    if (settings.saveLocation === 'gallery') {
      const ok = await ensureMediaLibraryPermission(true);
      if (ok) {
        for (const pageUri of pageUris) {
          await saveImageToGalleryAlbum(pageUri);
        }
      }
    }

    const doc: StoredDocument = {
      id,
      title,
      createdAt: new Date().toISOString(),
      pageCount: pageUris.length,
      pdfUri,
      thumbnailUri,
    };
    await upsertDocument(doc);
    const saveCount = await bumpSaveCount();
    void maybeShowInterstitial(saveCount);

    Alert.alert(
      uiTexts.savedTitle,
      settings.saveLocation === 'gallery'
        ? uiTexts.savedMessageGallery
        : uiTexts.savedMessageInternal,
      [
        { text: uiTexts.ok, style: 'cancel' },
        {
          text: uiTexts.share,
          onPress: () => {
            void shareFile(pdfUri);
          },
        },
        {
          text: uiTexts.exportSaf,
          onPress: () => {
            void exportPdfViaSaf(pdfUri, `${id}.pdf`);
          },
        },
      ],
    );

    return doc;
  } catch (e) {
    const message = e instanceof Error ? e.message : uiTexts.unknownError;
    Alert.alert(uiTexts.saveErrorTitle, uiTexts.saveFailed(message));
    return null;
  }
}

export async function saveMergedPdf(
  pdfUri: string,
  pageCount: number,
): Promise<StoredDocument | null> {
  try {
    const id = `merge-${Date.now()}`;
    const title = uiTexts.mergedTitleNamed(
      new Date().toLocaleString(localeTag),
    );
    const doc: StoredDocument = {
      id,
      title,
      createdAt: new Date().toISOString(),
      pageCount,
      pdfUri,
    };
    await upsertDocument(doc);
    const saveCount = await bumpSaveCount();
    void maybeShowInterstitial(saveCount);

    Alert.alert(uiTexts.mergedTitle, uiTexts.mergedMessage, [
      { text: uiTexts.ok, style: 'cancel' },
      {
        text: uiTexts.share,
        onPress: () => {
          void shareFile(pdfUri);
        },
      },
      {
        text: uiTexts.exportSaf,
        onPress: () => {
          void exportPdfViaSaf(pdfUri, `${id}.pdf`);
        },
      },
    ]);
    return doc;
  } catch (e) {
    const message = e instanceof Error ? e.message : uiTexts.unknownError;
    Alert.alert(uiTexts.mergeErrorTitle, uiTexts.mergeFailed(message));
    return null;
  }
}

async function saveImageToGalleryAlbum(imageUri: string): Promise<void> {
  const asset = await MediaLibrary.createAssetAsync(imageUri);
  try {
    const album = await MediaLibrary.getAlbumAsync(QUICKSCAN_ALBUM);
    if (album) {
      await MediaLibrary.addAssetsToAlbumAsync([asset.id], album, false);
    } else {
      await MediaLibrary.createAlbumAsync(QUICKSCAN_ALBUM, asset.id, false);
    }
  } catch {
    /* asset still in library */
  }
}

export async function shareFile(uri: string): Promise<void> {
  const available = await Sharing.isAvailableAsync();
  if (!available) {
    Alert.alert(
      uiTexts.sharingUnavailableTitle,
      uiTexts.sharingUnavailableMessage,
    );
    return;
  }
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: uiTexts.shareDialogTitle,
    UTI: 'com.adobe.pdf',
  });
}

/** Android Storage Access Framework â€” copy PDF to user-chosen folder */
export async function exportPdfViaSaf(
  pdfUri: string,
  fileName: string,
): Promise<void> {
  if (Platform.OS !== 'android') {
    await shareFile(pdfUri);
    return;
  }
  try {
    const permissions =
      await StorageAccessFramework.requestDirectoryPermissionsAsync();
    if (!permissions.granted) {
      Alert.alert(uiTexts.ok, uiTexts.safCancelled);
      return;
    }
    const dest = await StorageAccessFramework.createFileAsync(
      permissions.directoryUri,
      fileName.replace(/\.pdf$/i, ''),
      'application/pdf',
    );
    const base64 = await readAsStringAsync(pdfUri, {
      encoding: EncodingType.Base64,
    });
    await writeAsStringAsync(dest, base64, {
      encoding: EncodingType.Base64,
    });
    Alert.alert(uiTexts.savedTitle, uiTexts.safSuccess);
  } catch {
    Alert.alert(uiTexts.saveErrorTitle, uiTexts.safError);
  }
}

export function saveLocationLabel(location: SaveLocation): string {
  return location === 'gallery' ? uiTexts.gallery : uiTexts.internalStorage;
}
