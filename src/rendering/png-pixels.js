import { decodePng } from "./decode-png.js";

let worker;
let unavailable = false;
let nextId = 0;
let idleTimer;
const pending = new Map();

function getWorker() {
  clearTimeout(idleTimer);
  if (worker || unavailable || typeof document === "undefined" || typeof Worker === "undefined") return worker;
  try {
    worker = new Worker(new URL("../workers/png-decoder.worker.js", import.meta.url), { type: "module" });
  } catch {
    unavailable = true;
    return;
  }
  worker.onmessage = ({ data: { id, result, error } }) => {
    const job = pending.get(id);
    if (!job) return;
    pending.delete(id);
    if (error) job.reject(new Error(error));
    else job.resolve(result);
    if (!pending.size) idleTimer = setTimeout(() => {
      worker.terminate();
      worker = undefined;
    }, 1500);
  };
  worker.onmessageerror = worker.onerror = (event) => {
    event.preventDefault();
    if (unavailable) return;
    clearTimeout(idleTimer);
    unavailable = true;
    worker.terminate();
    worker = undefined;
    for (const job of pending.values()) job.resolve(decodePng(...job.args));
    pending.clear();
  };
  return worker;
}

export async function readPng(file, outputChannels, expectedWidth, expectedHeight) {
  const decoder = getWorker();
  if (!decoder) return decodePng(file, outputChannels, expectedWidth, expectedHeight);
  const args = [new URL(file, document.baseURI).href, outputChannels, expectedWidth, expectedHeight];
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { args, resolve, reject });
    decoder.postMessage({ id, args });
  });
}

export async function readPngPixels(file, width, height, outputChannels) {
  return (await readPng(file, outputChannels, width, height)).pixels;
}

export async function readPngCanvas(file) {
  const { pixels, width, height } = await readPng(file, 4);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const rgba = new Uint8ClampedArray(pixels.buffer, pixels.byteOffset, pixels.byteLength);
  canvas.getContext('2d').putImageData(new ImageData(rgba, width, height), 0, 0);
  return canvas;
}
