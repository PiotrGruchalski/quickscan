import { PDFDocument } from 'pdf-lib';
import {
  EncodingType,
  copyAsync,
  readAsStringAsync,
  writeAsStringAsync,
} from 'expo-file-system/legacy';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { ensureDocsDir } from '@/utils/storage';
import { uiTexts } from '@/constants/uiTexts';

const PDF_MAX_EDGE = 1600;
const PDF_JPEG_QUALITY = 0.72;

export async function createPdfFromImages(
  imageUris: string[],
  fileName?: string,
): Promise<string> {
  const pdf = await PDFDocument.create();

  for (const uri of imageUris) {
    const jpegUri = await compressForPdf(uri);
    const base64 = await readAsStringAsync(jpegUri, {
      encoding: EncodingType.Base64,
    });
    const bytes = base64ToUint8(base64);
    const image = await pdf.embedJpg(bytes);
    const page = pdf.addPage([image.width, image.height]);
    page.drawImage(image, {
      x: 0,
      y: 0,
      width: image.width,
      height: image.height,
    });
  }

  return writePdf(pdf, fileName ?? `dokument-${formatStamp()}.pdf`);
}

export async function mergeFilesToPdf(
  items: { uri: string; kind: 'image' | 'pdf' }[],
  fileName?: string,
): Promise<string> {
  const out = await PDFDocument.create();

  for (const item of items) {
    if (item.kind === 'pdf') {
      await appendPdfPages(out, item.uri);
    } else {
      const jpegUri = await compressForPdf(item.uri);
      const base64 = await readAsStringAsync(jpegUri, {
        encoding: EncodingType.Base64,
      });
      const bytes = base64ToUint8(base64);
      const image = await out.embedJpg(bytes);
      const page = out.addPage([image.width, image.height]);
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: image.width,
        height: image.height,
      });
    }
  }

  return writePdf(out, fileName ?? `scalony-${formatStamp()}.pdf`);
}

async function appendPdfPages(out: PDFDocument, uri: string): Promise<void> {
  try {
    const base64 = await readAsStringAsync(uri, {
      encoding: EncodingType.Base64,
    });
    const bytes = base64ToUint8(base64);
    const src = await PDFDocument.load(bytes, { ignoreEncryption: false });
    if (src.isEncrypted) {
      throw new Error(uiTexts.pdfEncrypted);
    }
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  } catch (e) {
    const message = e instanceof Error ? e.message : '';
    if (
      message === uiTexts.pdfEncrypted ||
      /encrypt|password|Encrypted/i.test(message)
    ) {
      throw new Error(uiTexts.pdfEncrypted);
    }
    if (/Invalid|corrupt|parse|PDF/i.test(message) || !message) {
      throw new Error(uiTexts.pdfCorrupt);
    }
    throw e instanceof Error ? e : new Error(uiTexts.pdfCorrupt);
  }
}

export async function copyThumbnail(
  imageUri: string,
  docId: string,
): Promise<string> {
  const root = await ensureDocsDir();
  const dest = `${root}thumb-${docId}.jpg`;
  const jpeg = await compressForPdf(imageUri, 480, 0.7);
  await copyAsync({ from: jpeg, to: dest });
  return dest;
}

async function compressForPdf(
  uri: string,
  maxEdge: number = PDF_MAX_EDGE,
  quality: number = PDF_JPEG_QUALITY,
): Promise<string> {
  const probed = await manipulateAsync(uri, [], {
    compress: 1,
    format: SaveFormat.JPEG,
  });
  const { width, height } = probed;
  const longest = Math.max(width, height);
  const actions =
    longest > maxEdge
      ? [
          {
            resize:
              width >= height ? { width: maxEdge } : { height: maxEdge },
          },
        ]
      : [];

  const result = await manipulateAsync(probed.uri, actions, {
    compress: quality,
    format: SaveFormat.JPEG,
  });
  return result.uri;
}

async function writePdf(pdf: PDFDocument, name: string): Promise<string> {
  const pdfBytes = await pdf.save();
  const root = await ensureDocsDir();
  const outUri = `${root}${name}`;
  await writeAsStringAsync(outUri, uint8ToBase64(pdfBytes), {
    encoding: EncodingType.Base64,
  });
  return outUri;
}

function formatStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

function base64ToUint8(base64: string): Uint8Array {
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    const slice = bytes.subarray(i, i + chunk);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}
