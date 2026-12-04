import test from 'node:test';
import assert from 'node:assert/strict';
import { decodePng } from '../src/rendering/decode-png.js';

const rgba = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAF0lEQVR4nGNgZedkYGRi/s/EyMjIAMIAC8oBIzkdkXYAAAAASUVORK5CYII=';
const interlacedGray = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAMAAAADCAAAAAEERNr1AAAAF0lEQVR4nGNgZGBmYOdkYGLgYGBhZQMAASoALh4XP7sAAAAASUVORK5CYII=';

test('le décodage conserve les couleurs transparentes et les deux canaux des textures RG', async () => {
  const full = await decodePng(rgba, 4, 2, 2);
  assert.deepEqual([...full.pixels], [5, 7, 9, 0, 1, 2, 3, 255, 6, 8, 10, 0, 2, 3, 4, 255]);
  const rg = await decodePng(rgba, 2);
  assert.deepEqual([...rg.pixels], [5, 7, 1, 2, 6, 8, 2, 3]);
});

test('les passes Adam7 placent leurs lignes et colonnes dans le bon ordre', async () => {
  const gray = await decodePng(interlacedGray, 1, 3, 3);
  assert.deepEqual([...gray.pixels], [1, 2, 3, 4, 5, 6, 7, 8, 9]);
});
