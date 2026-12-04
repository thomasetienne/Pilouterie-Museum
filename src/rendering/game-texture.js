import {
  ft as DataTexture,
  zi as RedFormat,
  Ni as RGFormat,
  Qi as SRGBColorSpace,
  Wn as LinearSRGBColorSpace,
  Hn as LinearMipmapLinearFilter,
  Rn as LinearFilter,
} from "../vendor/three/core.js";
import { readPng } from "./png-pixels.js";

// skMP contains only the smaller mip levels. Editors may discard the chunk.
// If an editor keeps it, validate its dimensions and its base-pixel digest.
async function readMipmaps(chunk, pixels, width, height, channels) {
  if (!chunk || chunk.length < 40) return [];
  const header = new DataView(chunk.buffer, chunk.byteOffset, 40);
  if (header.getUint32(0) !== width || header.getUint32(4) !== height) return [];
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", pixels));
  if (!digest.every((byte, i) => byte === chunk[8 + i])) return [];

  const stream = new Blob([chunk.subarray(40)]).stream()
    .pipeThrough(new DecompressionStream("deflate"));
  const mipmaps = [{ width, height, data: pixels }];
  let size = 0;
  while (width > 1 || height > 1) {
    width = Math.max(1, width >> 1);
    height = Math.max(1, height >> 1);
    mipmaps.push({ width, height });
    size += width * height * channels;
  }
  const levels = new Uint8Array(size);
  const reader = stream.getReader();
  let offset = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value.length > size - offset) {
      await reader.cancel();
      throw Error("Taille des niveaux de détail PNG incorrecte");
    }
    levels.set(value, offset);
    offset += value.length;
  }
  if (offset !== size) throw Error("Taille des niveaux de détail PNG incorrecte");
  offset = 0;
  for (const mip of mipmaps.slice(1)) {
    const end = offset + mip.width * mip.height * channels;
    mip.data = levels.subarray(offset, end);
    offset = end;
  }
  return mipmaps;
}

export async function loadGameTexture(url, { channels = 4, colorSpace = SRGBColorSpace, expectedWidth, expectedHeight } = {}) {
  const { width, height, pixels, mipChunk } = await readPng(url, channels, expectedWidth, expectedHeight);
  const format = channels === 1 ? RedFormat : channels === 2 ? RGFormat : undefined;
  const texture = new DataTexture(pixels, width, height, format);
  texture.colorSpace = colorSpace;
  texture.mipmaps = await readMipmaps(mipChunk, pixels, width, height, channels);
  texture.generateMipmaps = texture.mipmaps.length === 0;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return texture;
}

// Let the glTF importer use the same mip levels for the level atlases.
export const levelPngLoader = {
  matches(uri) {
    return /(?:^|\/)textures\/levels\/[^/]+\/[^/]*atlas\.png$/.test(uri);
  },
  load(url, onLoad, _onProgress, onError) {
    const colorSpace = url.endsWith("_mask_atlas.png") ? LinearSRGBColorSpace : SRGBColorSpace;
    loadGameTexture(url, { colorSpace }).then(onLoad, onError);
  },
};
