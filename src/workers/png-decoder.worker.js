import { decodePng } from "../rendering/decode-png.js";

// Only one full-resolution output buffer is being built at a time.
let queue = Promise.resolve();
self.onmessage = ({ data }) => {
  queue = queue.then(() => decode(data));
};

async function decode({ id, args }) {
  try {
    const result = await decodePng(...args);
    const buffers = [result.pixels.buffer];
    if (result.mipChunk) buffers.push(result.mipChunk.buffer);
    self.postMessage({ id, result }, buffers);
  } catch (error) {
    self.postMessage({ id, error: String(error.message ?? error) });
  }
}
