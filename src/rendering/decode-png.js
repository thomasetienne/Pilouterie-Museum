// These PNGs store shader data. Decode the channel values directly: a canvas
// can discard RGB in transparent pixels or apply a colour-profile conversion.
const samplesPerPixel = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
const adam7 = [
  [0, 0, 8, 8],
  [4, 0, 8, 8],
  [0, 4, 4, 8],
  [2, 0, 4, 4],
  [0, 2, 2, 4],
  [1, 0, 2, 2],
  [0, 1, 1, 2],
];

function paeth(left, above, corner) {
  const estimate = left + above - corner;
  const dl = Math.abs(estimate - left);
  const da = Math.abs(estimate - above);
  const dc = Math.abs(estimate - corner);
  if (dl <= da && dl <= dc) return left;
  return da <= dc ? above : corner;
}

function restoreRow(row, previous, stride, filter) {
  if (filter === 0) return;
  if (filter > 4) throw new Error("Filtre PNG inconnu");
  for (let i = 0; i < row.length; i++) {
    const left = i >= stride ? row[i - stride] : 0;
    const above = previous[i];
    const corner = i >= stride ? previous[i - stride] : 0;
    switch (filter) {
      case 1:
        row[i] += left;
        break;
      case 2:
        row[i] += above;
        break;
      case 3:
        row[i] += (left + above) >>> 1;
        break;
      case 4:
        row[i] += paeth(left, above, corner);
        break;
    }
  }
}

function sampleAt(row, index, depth) {
  if (depth === 8) return row[index];
  if (depth === 16) return (row[index * 2] << 8) | row[index * 2 + 1];
  const bit = index * depth;
  return (row[bit >>> 3] >>> (8 - depth - (bit & 7))) & ((1 << depth) - 1);
}

export async function decodePng(file, outputChannels, expectedWidth, expectedHeight) {
  const response = await fetch(file, { cache: "no-cache" });
  if (!response.ok) throw new Error(file + " : HTTP " + response.status);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const view = new DataView(bytes.buffer);
  const width = view.getUint32(16), height = view.getUint32(20);
  if (
    view.getUint32(0) !== 0x89504e47 ||
    view.getUint32(4) !== 0x0d0a1a0a ||
    view.getUint32(12) !== 0x49484452 ||
    (expectedWidth !== undefined && expectedWidth !== width) ||
    (expectedHeight !== undefined && expectedHeight !== height)
  ) {
    throw new Error(file + " : PNG attendu de " + expectedWidth + " × " + expectedHeight);
  }

  const depth = bytes[24],
    type = bytes[25],
    samples = samplesPerPixel[type];
  if (!samples || ![1, 2, 4, 8, 16].includes(depth) || bytes[28] > 1) {
    throw new Error(file + " : format PNG inconnu");
  }
  let palette, transparency, mipChunk;
  const compressed = [];
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const length = view.getUint32(offset);
    const tag = view.getUint32(offset + 4);
    if (offset + length + 12 > bytes.length)
      throw new Error(file + " : PNG tronqué");
    const chunk = bytes.subarray(offset + 8, offset + 8 + length);
    if (tag === 0x736b4d50) mipChunk = chunk; // skMP, lower-resolution mip levels
    if (tag === 0x49444154) compressed.push(chunk); // IDAT
    if (tag === 0x504c5445) palette = chunk; // PLTE
    if (tag === 0x74524e53) transparency = chunk; // tRNS
    offset += length + 12;
    if (tag === 0x49454e44) break;
  }
  const inflated = new Blob(compressed)
    .stream()
    .pipeThrough(new DecompressionStream("deflate"));
  // Keep only the current deflate chunk and two scanlines alongside the final pixels.
  const reader = inflated.getReader();
  let chunk = new Uint8Array(0), cursor = 0;
  async function fillRow(line) {
    let written = 0;
    while (written < line.length) {
      if (cursor === chunk.length) {
        const part = await reader.read();
        if (part.done) throw new Error(file + " : ligne PNG incomplète");
        chunk = part.value;
        cursor = 0;
      }
      const count = Math.min(line.length - written, chunk.length - cursor);
      line.set(chunk.subarray(cursor, cursor + count), written);
      cursor += count;
      written += count;
    }
  }
  const result = new Uint8Array(width * height * outputChannels);
  const stride = Math.ceil((samples * depth) / 8);
  const max = (1 << depth) - 1;
  const toByte = (value) => Math.round((value * 255) / max);
  const key =
    transparency && type !== 3
      ? new DataView(
          transparency.buffer,
          transparency.byteOffset,
          transparency.byteLength,
        )
      : null;
  for (const [x0, y0, dx, dy] of bytes[28] ? adam7 : [[0, 0, 1, 1]]) {
    const columns = Math.ceil((width - x0) / dx);
    if (columns <= 0) continue;
    const rowBytes = Math.ceil((columns * samples * depth) / 8);
    const lines = [new Uint8Array(rowBytes + 1), new Uint8Array(rowBytes + 1)];
    const rows = lines.map(line => line.subarray(1));
    let index = 0;
    for (let y = y0; y < height; y += dy) {
      const row = rows[index];
      await fillRow(lines[index]);
      restoreRow(row, rows[1 - index], stride, lines[index][0]);
      index = 1 - index;
      if (dx === 1 && depth === 8 &&
          ((type === 0 && outputChannels === 1) || (type === 6 && outputChannels === 4))) {
        result.set(row, (y * width + x0) * outputChannels);
        continue;
      }
      for (let column = 0; column < columns; column++) {
        const input = column * samples;
        const out = (y * width + x0 + column * dx) * outputChannels;
        const first = sampleAt(row, input, depth);
        const red = type === 3 ? palette[first * 3] : toByte(first);
        result[out] = red;
        if (outputChannels === 1) continue;
        if (outputChannels === 2) {
          result[out + 1] = type === 3 ? palette[first * 3 + 1]
            : type === 2 || type === 6 ? toByte(sampleAt(row, input + 1, depth)) : red;
          continue;
        }
        if (type === 3) {
          result[out + 1] = palette[first * 3 + 1];
          result[out + 2] = palette[first * 3 + 2];
          result[out + 3] = transparency?.[first] ?? 255;
        } else if (type === 2 || type === 6) {
          const green = sampleAt(row, input + 1, depth),
            blue = sampleAt(row, input + 2, depth);
          result[out + 1] = toByte(green);
          result[out + 2] = toByte(blue);
          const transparent =
            key &&
            first === key.getUint16(0) &&
            green === key.getUint16(2) &&
            blue === key.getUint16(4);
          result[out + 3] =
            type === 6
              ? toByte(sampleAt(row, input + 3, depth))
              : transparent
                ? 0
                : 255;
        } else {
          result[out + 1] = result[out + 2] = red;
          result[out + 3] =
            type === 4
              ? toByte(sampleAt(row, input + 1, depth))
              : key && first === key.getUint16(0)
                ? 0
                : 255;
        }
      }
    }
  }
  if (cursor !== chunk.length || !(await reader.read()).done)
    throw new Error(file + " : taille des pixels inattendue");
  return { width, height, pixels: result, mipChunk };
}
