import { useCallback, useEffect, useState } from 'react';
import type { AppSettings, StoredDocument } from '@/types';
import {
  loadDocuments,
  loadSettings,
  removeDocument,
  saveSettings,
} from '@/utils/storage';

export function useDocuments() {
  const [documents, setDocuments] = useState<StoredDocument[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [docs, s] = await Promise.all([loadDocuments(), loadSettings()]);
      setDocuments(docs);
      setSettings(s);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const deleteDoc = useCallback(
    async (id: string) => {
      await removeDocument(id);
      await refresh();
    },
    [refresh],
  );

  const updateSaveLocation = useCallback(
    async (saveLocation: AppSettings['saveLocation']) => {
      const current = settings ?? (await loadSettings());
      const next = { ...current, saveLocation };
      await saveSettings(next);
      setSettings(next);
    },
    [settings],
  );

  return {
    documents,
    settings,
    loading,
    refresh,
    deleteDoc,
    updateSaveLocation,
  };
}
