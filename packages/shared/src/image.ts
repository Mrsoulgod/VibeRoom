export type AllowedImageMime = 'image/png' | 'image/jpeg' | 'image/webp';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MiB

export interface ValidatedImage {
  mime: AllowedImageMime;
  ext: 'png' | 'jpg' | 'webp';
  bytes: Uint8Array;
  width: number | null;
  height: number | null;
  exifStripped: boolean;
  removedMetadataSegments: number;
}

export function detectImageMime(bytes: Uint8Array): AllowedImageMime | null {
  if (bytes.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

function readUint32BE(buf: Uint8Array, offset: number): number {
  return (
    ((buf[offset]! << 24) |
      (buf[offset + 1]! << 16) |
      (buf[offset + 2]! << 8) |
      buf[offset + 3]!) >>>
    0
  );
}

function readUint16BE(buf: Uint8Array, offset: number): number {
  return (buf[offset]! << 8) | buf[offset + 1]!;
}

function readUint32LE(buf: Uint8Array, offset: number): number {
  return (
    (buf[offset]! |
      (buf[offset + 1]! << 8) |
      (buf[offset + 2]! << 16) |
      (buf[offset + 3]! << 24)) >>>
    0
  );
}

function writeUint32LE(buf: Uint8Array, offset: number, val: number): void {
  buf[offset] = val & 0xff;
  buf[offset + 1] = (val >>> 8) & 0xff;
  buf[offset + 2] = (val >>> 16) & 0xff;
  buf[offset + 3] = (val >>> 24) & 0xff;
}

function concatBytes(chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((acc, c) => acc + c.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

function stripPngMetadata(bytes: Uint8Array): {
  bytes: Uint8Array;
  width: number | null;
  height: number | null;
  removed: number;
} {
  const signature = bytes.slice(0, 8);
  const kept: Uint8Array[] = [signature];
  let offset = 8;
  let width: number | null = null;
  let height: number | null = null;
  let removed = 0;

  const STRIP_CHUNKS = new Set(['eXIf', 'tEXt', 'iTXt', 'zTXt', 'tIME']);

  while (offset + 12 <= bytes.length) {
    const length = readUint32BE(bytes, offset);
    const chunkTotal = 12 + length;
    if (offset + chunkTotal > bytes.length) {
      throw new Error('Corrupt PNG chunk length');
    }
    const type = String.fromCharCode(
      bytes[offset + 4]!,
      bytes[offset + 5]!,
      bytes[offset + 6]!,
      bytes[offset + 7]!
    );

    if (type === 'IHDR' && length >= 8) {
      width = readUint32BE(bytes, offset + 8);
      height = readUint32BE(bytes, offset + 12);
    }

    if (STRIP_CHUNKS.has(type)) {
      removed++;
    } else {
      kept.push(bytes.slice(offset, offset + chunkTotal));
    }

    offset += chunkTotal;
    if (type === 'IEND') break;
  }

  return { bytes: concatBytes(kept), width, height, removed };
}

function stripJpegMetadata(bytes: Uint8Array): {
  bytes: Uint8Array;
  width: number | null;
  height: number | null;
  removed: number;
} {
  const kept: Uint8Array[] = [bytes.slice(0, 2)]; // SOI FF D8
  let offset = 2;
  let width: number | null = null;
  let height: number | null = null;
  let removed = 0;

  while (offset < bytes.length) {
    if (bytes[offset] !== 0xff) {
      throw new Error('Invalid JPEG marker alignment');
    }
    while (offset < bytes.length && bytes[offset] === 0xff) offset++;
    if (offset >= bytes.length) break;

    const marker = bytes[offset]!;
    offset++;

    // Standalone markers (TEM, RST0-RST7, EOI)
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      kept.push(new Uint8Array([0xff, marker]));
      if (marker === 0xd9) break;
      continue;
    }

    // SOS (Start of Scan) — remainder up to EOI is entropy-coded scan data
    if (marker === 0xda) {
      kept.push(bytes.slice(offset - 2));
      break;
    }

    if (offset + 2 > bytes.length) {
      throw new Error('Truncated JPEG segment');
    }
    const segLen = readUint16BE(bytes, offset);
    if (segLen < 2 || offset + segLen > bytes.length) {
      throw new Error('Invalid JPEG segment length');
    }

    // Extract dimensions from SOF0..SOF3, SOF5..SOF7, SOF9..SOF11
    if (
      ((marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb)) &&
      segLen >= 7
    ) {
      height = readUint16BE(bytes, offset + 3);
      width = readUint16BE(bytes, offset + 5);
    }

    // Strip APP1 (EXIF/XMP), APP12, APP13 (IPTC/Photoshop), COM (comments)
    const shouldStrip =
      marker === 0xe1 || marker === 0xec || marker === 0xed || marker === 0xfe;

    if (shouldStrip) {
      removed++;
    } else {
      kept.push(new Uint8Array([0xff, marker]));
      kept.push(bytes.slice(offset, offset + segLen));
    }

    offset += segLen;
  }

  return { bytes: concatBytes(kept), width, height, removed };
}

function stripWebpMetadata(bytes: Uint8Array): {
  bytes: Uint8Array;
  width: number | null;
  height: number | null;
  removed: number;
} {
  const kept: Uint8Array[] = [bytes.slice(0, 12)];
  let offset = 12;
  let width: number | null = null;
  let height: number | null = null;
  let removed = 0;

  while (offset + 8 <= bytes.length) {
    const fourcc = String.fromCharCode(
      bytes[offset]!,
      bytes[offset + 1]!,
      bytes[offset + 2]!,
      bytes[offset + 3]!
    );
    const size = readUint32LE(bytes, offset + 4);
    const paddedSize = size + (size % 2);
    const total = 8 + paddedSize;
    if (offset + 8 + size > bytes.length) {
      throw new Error('Corrupt WebP chunk');
    }

    const chunkSlice = bytes.slice(offset, Math.min(bytes.length, offset + total));

    if (fourcc === 'VP8X' && size >= 10) {
      // Clear EXIF (0x08) and XMP (0x04) metadata flags in VP8X
      chunkSlice[8] = chunkSlice[8]! & ~0x0c;
      width = 1 + (chunkSlice[12]! | (chunkSlice[13]! << 8) | (chunkSlice[14]! << 16));
      height = 1 + (chunkSlice[15]! | (chunkSlice[16]! << 8) | (chunkSlice[17]! << 16));
    } else if (fourcc === 'VP8 ' && size >= 10 && width === null) {
      if (chunkSlice[11] === 0x9d && chunkSlice[12] === 0x01 && chunkSlice[13] === 0x2a) {
        width = (chunkSlice[14]! | (chunkSlice[15]! << 8)) & 0x3fff;
        height = (chunkSlice[16]! | (chunkSlice[17]! << 8)) & 0x3fff;
      }
    } else if (fourcc === 'VP8L' && size >= 5 && width === null) {
      const bits = readUint32LE(chunkSlice, 9);
      width = (bits & 0x3fff) + 1;
      height = ((bits >>> 14) & 0x3fff) + 1;
    }

    if (fourcc === 'EXIF' || fourcc === 'XMP ') {
      removed++;
    } else {
      kept.push(chunkSlice);
    }

    offset += total;
  }

  const out = concatBytes(kept);
  writeUint32LE(out, 4, out.length - 8);
  return { bytes: out, width, height, removed };
}

/**
 * Validates image magic bytes and size, then strips EXIF / XMP / IPTC / text
 * metadata chunks server-side before object storage upload.
 */
export function validateAndStripImage(rawBytes: Uint8Array): ValidatedImage {
  if (rawBytes.byteLength === 0) {
    throw new Error('Image payload is empty');
  }
  if (rawBytes.byteLength > MAX_IMAGE_BYTES) {
    throw new Error(`Image exceeds maximum allowed size (${MAX_IMAGE_BYTES} bytes)`);
  }

  const mime = detectImageMime(rawBytes);
  if (!mime) {
    throw new Error('Unsupported or spoofed image format (only PNG, JPEG, WebP allowed)');
  }

  if (mime === 'image/png') {
    const res = stripPngMetadata(rawBytes);
    return {
      mime,
      ext: 'png',
      bytes: res.bytes,
      width: res.width,
      height: res.height,
      exifStripped: true,
      removedMetadataSegments: res.removed,
    };
  }

  if (mime === 'image/jpeg') {
    const res = stripJpegMetadata(rawBytes);
    return {
      mime,
      ext: 'jpg',
      bytes: res.bytes,
      width: res.width,
      height: res.height,
      exifStripped: true,
      removedMetadataSegments: res.removed,
    };
  }

  const res = stripWebpMetadata(rawBytes);
  return {
    mime,
    ext: 'webp',
    bytes: res.bytes,
    width: res.width,
    height: res.height,
    exifStripped: true,
    removedMetadataSegments: res.removed,
  };
}
