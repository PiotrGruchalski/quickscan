export type DocumentFilter = 'original' | 'document' | 'bw';

export type SaveLocation = 'gallery' | 'internal';

export type StoredDocument = {
  id: string;
  title: string;
  createdAt: string;
  pageCount: number;
  /** Local PDF path inside app documents folder — never MediaStore */
  pdfUri: string;
  thumbnailUri?: string;
};

export type AppSettings = {
  /** Gallery = page images to QuickScan album; PDF always stays in app docs */
  saveLocation: SaveLocation;
  saveCount: number;
};

export type MergeItem = {
  id: string;
  uri: string;
  name: string;
  mimeType?: string | null;
  kind: 'image' | 'pdf';
};
