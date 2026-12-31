/**
 * Writes the print size into a PNG. Canvas images have none, so print programs
 * assume screen resolution and open an A3 sheet at three times its size.
 */

/** Signature (8 bytes) and header chunk (25 bytes), which always come first */
const HEADER_END = 33;
const PHYS = 0x70485973;
const IDAT = 0x49444154;

function crc32(bytes: Uint8Array): number {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return ~crc >>> 0;
}

function densityChunk(pixelsPerMetre: number): Uint8Array<ArrayBuffer> {
  const chunk = new Uint8Array(21);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, 9);
  view.setUint32(4, PHYS);
  view.setUint32(8, pixelsPerMetre);
  view.setUint32(12, pixelsPerMetre);
  view.setUint8(16, 1);
  view.setUint32(17, crc32(chunk.subarray(4, 17)));
  return chunk;
}

export async function withPrintDensity(png: Blob, pixelsPerMetre: number): Promise<Blob> {
  const bytes = new Uint8Array(await png.arrayBuffer());
  const view = new DataView(bytes.buffer);
  const chunk = densityChunk(pixelsPerMetre);
  for (let at = HEADER_END; at + 8 <= bytes.length && view.getUint32(at + 4) !== IDAT; at += view.getUint32(at) + 12) {
    if (view.getUint32(at + 4) !== PHYS) continue;
    bytes.set(chunk, at);
    return new Blob([bytes], { type: 'image/png' });
  }
  return new Blob([bytes.subarray(0, HEADER_END), chunk, bytes.subarray(HEADER_END)], { type: 'image/png' });
}
