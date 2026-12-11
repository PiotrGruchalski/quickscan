import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  documentDirectory,
  getInfoAsync,
  makeDirectoryAsync,
  deleteAsync,
} from 'expo-file-system/legacy';
import { DOCUMENTS_KEY, DOCS_DIR_NAME, SETTINGS_KEY } from '@/constants/storage';
import { uiTexts } from '@/i18n';
import type { AppSettings, StoredDocument } from '@/types';

const DEFAULT_SETTINGS: AppSettings = {
  saveLocation: 'gallery',
  saveCount: 0,
};

export function getDocsRoot(): string {
  const base = documentDirectory;
  if (!base) {
    throw new Error(uiTexts.docsDirMissing);
  }
  return `${base}${DOCS_DIR_NAME}/`;
}

export async function ensureDocsDir(): Promise<string> {
  const root = getDocsRoot();
  const info = await getInfoAsync(root);
  if (!info.exists) {
    await makeDirectoryAsync(root, { intermediates: true });
  }
  return root;
}

export async function loadDocuments(): Promise<StoredDocument[]> {
  const raw = await AsyncStorage.getItem(DOCUMENTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as StoredDocument[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveDocuments(docs: StoredDocument[]): Promise<void> {
  await AsyncStorage.setItem(DOCUMENTS_KEY, JSON.stringify(docs));
}

export async function upsertDocument(doc: StoredDocument): Promise<void> {
  const docs = await loadDocuments();
  const idx = docs.findIndex((d) => d.id === doc.id);
  if (idx >= 0) docs[idx] = doc;
  else docs.unshift(doc);
  await saveDocuments(docs);
}

export async function removeDocument(id: string): Promise<void> {
  const docs = await loadDocuments();
  const target = docs.find((d) => d.id === id);
  const next = docs.filter((d) => d.id !== id);
  await saveDocuments(next);
  if (target?.pdfUri) {
    try {
      await deleteAsync(target.pdfUri, { idempotent: true });
    } catch {
      /* ignore */
    }
  }
  if (target?.thumbnailUri) {
    try {
      await deleteAsync(target.thumbnailUri, { idempotent: true });
    } catch {
      /* ignore */
    }
  }
}

export async function loadSettings(): Promise<AppSettings> {
  const raw = await AsyncStorage.getItem(SETTINGS_KEY);
  if (!raw) return { ...DEFAULT_SETTINGS };
  try {
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as AppSettings) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function bumpSaveCount(): Promise<number> {
  const settings = await loadSettings();
  const next = { ...settings, saveCount: settings.saveCount + 1 };
  await saveSettings(next);
  return next.saveCount;
}
