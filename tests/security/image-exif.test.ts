import { describe, expect, it } from 'vitest';
import { MAX_IMAGE_BYTES, validateAndStripImage } from '../../packages/shared/src/image.js';

function makePngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const len = data.length;
  out[0] = (len >>> 24) & 0xff;
  out[1] = (len >>> 16) & 0xff;
  out[2] = (len >>> 8) & 0xff;
  out[3] = len & 0xff;
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  return out;
}

describe('Image Validation & EXIF/Metadata Stripping', () => {
  it('strips PNG tEXt and eXIf chunks while preserving IHDR dimensions', () => {
    const sig = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const ihdrData = new Uint8Array(13);
    // 640x480
    ihdrData[2] = 0x02;
    ihdrData[3] = 0x80;
    ihdrData[6] = 0x01;
    ihdrData[7] = 0xe0;
    const ihdr = makePngChunk('IHDR', ihdrData);
    const textChunk = makePngChunk('tEXt', new TextEncoder().encode('Comment\0GPS=37.77,-122.41'));
    const exifChunk = makePngChunk('eXIf', new Uint8Array([0x4d, 0x4d, 0x00, 0x2a]));
    const iend = makePngChunk('IEND', new Uint8Array(0));

    const combined = new Uint8Array(sig.length + ihdr.length + textChunk.length + exifChunk.length + iend.length);
    let pos = 0;
    for (const part of [sig, ihdr, textChunk, exifChunk, iend]) {
      combined.set(part, pos);
      pos += part.length;
    }

    const res = validateAndStripImage(combined);
    expect(res.mime).toBe('image/png');
    expect(res.width).toBe(640);
    expect(res.height).toBe(480);
    expect(res.exifStripped).toBe(true);
    expect(res.removedMetadataSegments).toBe(2);
    expect(new TextDecoder().decode(res.bytes)).not.toContain('GPS=37.77');
  });

  it('strips JPEG APP1 EXIF & COM segments', () => {
    const jpeg = new Uint8Array([
      0xff, 0xd8, // SOI
      0xff, 0xe1, 0x00, 0x08, 0x45, 0x78, 0x69, 0x66, 0x00, 0x00, // APP1 EXIF
      0xff, 0xfe, 0x00, 0x06, 0x41, 0x42, 0x43, 0x44, // COM
      0xff, 0xc0, 0x00, 0x0b, 0x08, 0x01, 0x00, 0x02, 0x00, 0x03, 0x01, 0x11, 0x00, // SOF0 512x256
      0xff, 0xd9, // EOI
    ]);

    const res = validateAndStripImage(jpeg);
    expect(res.mime).toBe('image/jpeg');
    expect(res.width).toBe(512);
    expect(res.height).toBe(256);
    expect(res.removedMetadataSegments).toBe(2);
    expect(res.bytes.length).toBeLessThan(jpeg.length);
  });

  it('rejects spoofed non-image bytes and oversized payloads', () => {
    const fakeSvg = new TextEncoder().encode('<svg onload="alert(1)"></svg>');
    expect(() => validateAndStripImage(fakeSvg)).toThrow(/Unsupported/);

    const huge = new Uint8Array(MAX_IMAGE_BYTES + 1);
    expect(() => validateAndStripImage(huge)).toThrow(/exceeds maximum/);
  });
});
