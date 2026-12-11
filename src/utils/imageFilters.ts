import { Buffer } from 'buffer';
import jpeg from 'jpeg-js';
import {
  EncodingType,
  cacheDirectory,
  readAsStringAsync,
  writeAsStringAsync,
} from 'expo-file-system/legacy';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import type { DocumentFilter } from '@/types';

const g = globalThis as typeof globalThis & { Buffer?: typeof Buffer };
if (typeof g.Buffer === 'undefined') {
  g.Buffer = Buffer;
}

export async function rotateImage(
  uri: string,
  degrees: number,
): Promise<string> {
  const result = await manipulateAsync(uri, [{ rotate: degrees }], {
    compress: 0.92,
    format: SaveFormat.JPEG,
  });
  return result.uri;
}

/**
 * Persist filter to a new JPEG file so PDF generation matches the preview.
 */
export async function applyFilter(
  uri: string,
  filter: DocumentFilter,
): Promise<string> {
  if (filter === 'original') {
    const ensured = await ensureJpeg(uri);
    return ensured;
  }

  const jpegUri = await ensureJpeg(uri);
  const base64 = await readAsStringAsync(jpegUri, {
    encoding: EncodingType.Base64,
  });
  const raw = jpeg.decode(Buffer.from(base64, 'base64'), { useTArray: true });
  const { data, width, height } = raw;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let gCh = data[i + 1];
    let b = data[i + 2];

    if (filter === 'bw') {
      const gray = 0.299 * r + 0.587 * gCh + 0.114 * b;
      const contrast = 1.55;
      const mid = 128;
      const v = clamp(mid + (gray - mid) * contrast);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
    } else {
      const contrast = 1.35;
      const brightness = 12;
      const mid = 128;
      r = clamp(mid + (r - mid) * contrast + brightness);
      gCh = clamp(mid + (gCh - mid) * contrast + brightness);
      b = clamp(mid + (b - mid) * contrast + brightness);
      data[i] = r;
      data[i + 1] = gCh;
      data[i + 2] = b;
    }
  }

  const encoded = jpeg.encode({ data, width, height }, 90);
  const outBase64 = Buffer.from(encoded.data).toString('base64');
  const outPath = `${cacheDirectory}qs-filter-${Date.now()}.jpg`;
  await writeAsStringAsync(outPath, outBase64, {
    encoding: EncodingType.Base64,
  });
  return outPath;
}

async function ensureJpeg(uri: string): Promise<string> {
  const lower = uri.toLowerCase();
  if (lower.includes('.jpg') || lower.includes('.jpeg')) return uri;
  const result = await manipulateAsync(uri, [], {
    compress: 0.95,
    format: SaveFormat.JPEG,
  });
  return result.uri;
}

function clamp(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}
