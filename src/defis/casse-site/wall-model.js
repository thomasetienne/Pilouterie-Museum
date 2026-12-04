import {
  j as BufferGeometry, Lt as Float32BufferAttribute, L as CanvasTexture,
  Qi as SRGBColorSpace, mr as MeshStandardMaterial,
} from '../../vendor/three/core.js';

export const radius = 5.32;
const depth = 0.19;
export const outline = Array.from({ length: 64 }, (_, index) => {
  const angle = index * Math.PI / 32;
  return [radius * Math.cos(angle), radius * Math.sin(angle)];
});

export function prismPoints(polygon) {
  return new Float32Array(polygon.flatMap(([x, y]) => [x, y, depth, x, y, -depth]));
}

function clip(polygon, axis, bound, side) {
  const result = [];
  let previous = polygon.at(-1);
  for (const point of polygon) {
    const inside = (point[axis] - bound) * side >= 0;
    if (inside !== ((previous[axis] - bound) * side >= 0)) {
      const t = (bound - previous[axis]) / (point[axis] - previous[axis]);
      result.push(previous.map((value, i) => value + t * (point[i] - value)));
    }
    if (inside) result.push(point);
    previous = point;
  }
  return result;
}

export function brickPolygons() {
  const bricks = [];
  const height = 1.52;
  const width = 2.45;
  for (let row = -3; row <= 3; row++) {
    const bottom = (row - 0.5) * height;
    const strip = clip(clip(outline, 1, bottom, 1), 1, bottom + height, -1);
    for (let col = -3; col <= 3; col++) {
      const left = (col - (row % 2 === 0 ? 0.5 : 0)) * width;
      const polygon = clip(clip(strip, 0, left, 1), 0, left + width, -1);
      if (polygon.length >= 3) bricks.push(polygon);
    }
  }
  return bricks;
}

export function brickGeometry(polygon, center) {
  const geometry = new BufferGeometry();
  const positions = [], uv = [], indices = [];
  const add = ([x, y], z) => {
    positions.push(x - center.x, y - center.y, z);
    uv.push(x / (radius * 2) + 0.5, y / (radius * 2) + 0.5);
    return positions.length / 3 - 1;
  };
  const n = polygon.length;
  for (const point of polygon) add(point, depth);
  for (let i = 1; i < n - 1; i++) indices.push(0, i, i + 1);
  geometry.addGroup(0, indices.length, 0);

  const edgeStart = indices.length;
  for (const point of polygon) add(point, -depth);
  for (let i = 1; i < n - 1; i++) indices.push(n, n + i + 1, n + i);
  for (let i = 0; i < n; i++) {
    const a = polygon[i], b = polygon[(i + 1) % n];
    const start = add(a, depth);
    add(a, -depth); add(b, -depth); add(b, depth);
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  geometry.addGroup(edgeStart, indices.length - edgeStart, 1);
  geometry.setIndex(indices);
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geometry.computeVertexNormals();
  return geometry;
}

const textureSize = 1024;
const toTexel = value => (value / (radius * 2) + 0.5) * textureSize;
const palette = ['#566281', '#596987', '#65748e', '#68748d', '#4d5b79', '#606583'];

function paintWall(ctx, polygons) {
  ctx.fillStyle = '#30364b';
  ctx.fillRect(0, 0, textureSize, textureSize);
  polygons.forEach((polygon, index) => {
    ctx.beginPath();
    for (const [x, y] of polygon) ctx.lineTo(toTexel(x), toTexel(-y));
    ctx.closePath();
    ctx.fillStyle = palette[index % palette.length];
    ctx.fill();
    ctx.strokeStyle = '#333a51';
    ctx.lineWidth = 6;
    ctx.stroke();
  });

  // Grain and highlights are baked across the atlas so the paint travels with each brick.
  let grain = 48271;
  for (let i = 0; i < 4200; i++) {
    grain = (grain * 16807) % 2147483647;
    const x = grain % textureSize;
    grain = (grain * 16807) % 2147483647;
    const y = grain % textureSize;
    ctx.fillStyle = i % 3 === 0 ? '#b9c9e335' : '#1a233731';
    ctx.fillRect(x, y, 1 + (grain % 5), 1 + (grain % 2));
  }
  const shade = ctx.createLinearGradient(0, 0, 0, textureSize);
  shade.addColorStop(0, '#9ccaff38');
  shade.addColorStop(0.55, '#9ccaff00');
  shade.addColorStop(1, '#1e244175');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, textureSize, textureSize);
}

function paintTag(ctx) {
  ctx.save();
  ctx.translate(512, 575);
  ctx.rotate(-0.1);
  ctx.font = 'italic 900 142px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 28;
  ctx.strokeStyle = '#24223d';
  ctx.strokeText('CASSE-MOI', 0, 9, 760);
  ctx.lineWidth = 13;
  ctx.strokeStyle = '#f47946';
  ctx.strokeText('CASSE-MOI', 0, 8, 760);
  ctx.fillStyle = '#ffe694';
  ctx.fillText('CASSE-MOI', 0, 0, 760);
  ctx.restore();
}

export function wallMaterials(polygons) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = textureSize;
  const ctx = canvas.getContext('2d');
  paintWall(ctx, polygons);
  paintTag(ctx);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  const decal = new Image();
  decal.onload = () => {
    paintWall(ctx, polygons);
    const scale = Math.min(780 / decal.naturalWidth, 455 / decal.naturalHeight);
    const width = decal.naturalWidth * scale, height = decal.naturalHeight * scale;
    ctx.drawImage(decal, (textureSize - width) / 2, 568 - height / 2, width, height);
    texture.needsUpdate = true;
  };
  decal.src = new URL('/assets/textures/levels/beach/casse-site-tag.png', import.meta.url).href;
  const face = new MeshStandardMaterial({ map: texture, roughness: 0.94, emissive: 0x252939, emissiveIntensity: 0.7 });
  const edge = new MeshStandardMaterial({ color: 0x59617a, roughness: 0.92, emissive: 0x1e2333, emissiveIntensity: 0.55 });
  return { face, edge, dispose() {
    decal.onload = null;
    texture.dispose();
    face.dispose();
    edge.dispose();
  } };
}
