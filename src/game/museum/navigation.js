import { A as BufferAttribute, j as BufferGeometry, qt as Group, ar as Mesh, no as Vector3 } from '../../vendor/three/core.js';
import { r as MeshBasicNodeMaterial } from '../../vendor/three/webgpu-renderer.js';
import {
  Cr as color, wa as mix, eo as positionWorld, Ro as smoothstep, is as uniform, ls as uv,
} from '../../vendor/three/shader-nodes.js';
import { cellAt, markExhibits, readGrid } from './pathfinder.js';
import { clearSegment } from './route-curve.js';

const routeWidth = 0.88;
const arrowWidth = 1.9;
const fadeTime = 180;
const surfaceClearance = 0.11;
const crestSamples = [[0.5, 0.5], [0, 0.5], [0.5, 0], [1 / 3, 1 / 3]];
const distance = (a, b) => Math.hypot(b[0] - a[0], b[2] - a[2]);

function measure(points) {
  const arc = new Float32Array(points.length);
  for (let i = 1; i < points.length; i++) arc[i] = arc[i - 1] + distance(points[i - 1], points[i]);
  return arc;
}

// Densifier le ruban en largeur et en longueur, puis poser chaque sommet
// sur le terrain physique. Le générateur permet de répartir les rayons sur plusieurs images.
function* ribbonGeometry(points, arc, surfaceHeight) {
  if (points.length < 2) return new BufferGeometry();
  const tip = points.at(-1), last = points.at(-2);
  const end = arc.at(-1), tail = distance(last, tip);
  const headLength = Math.min(1.15, tail * 0.85);
  const base = tip.map((v, k) => v + (last[k] - v) * headLength / tail);
  const spine = [...points.slice(0, -1), base];
  const positions = [], coords = [], indices = [];
  let previous = null;
  function* section(p, nx, nz, radius, travel, connect = true) {
    const row = { x: p[0], y: p[1], z: p[2], wx: nx * radius, wz: nz * radius, travel };
    const steps = previous && connect ? Math.max(1, Math.ceil(Math.hypot(previous.x - p[0], previous.z - p[2]) / 0.28)) : 1;
    const start = previous && connect ? previous : row;
    for (let step = 1; step <= steps; step++) {
      const t = step / steps, first = positions.length / 3;
      const expected = start.y + (row.y - start.y) * t;
      for (const side of [-1, 0, 1]) {
        const x = start.x + (row.x - start.x) * t + side * (start.wx + (row.wx - start.wx) * t);
        const z = start.z + (row.z - start.z) * t + side * (start.wz + (row.wz - start.wz) * t);
        const y = surfaceHeight({ x, y: expected, z }) ?? expected;
        positions.push(x, y + surfaceClearance, z);
        coords.push(start.travel + (row.travel - start.travel) * t, side);
      }
      if (first && connect) {
        for (let k = first - 3; k < first - 1; k++) indices.push(k, k + 1, k + 3, k + 1, k + 4, k + 3);
      }
      yield;
    }
    previous = row;
  }
  for (let i = 0; i < spine.length; i++) {
    const p = spine[i], prev = spine[i - 1], next = spine[i + 1] || tip;
    const d = distance(p, next);
    const dx = (next[0] - p[0]) / d, dz = (next[2] - p[2]) / d;
    const back = prev ? distance(prev, p) : 1;
    const tx = dx + (prev ? (p[0] - prev[0]) / back : dx);
    const tz = dz + (prev ? (p[2] - prev[2]) / back : dz);
    const norm = Math.hypot(tx, tz);
    const nx = norm > 0.01 ? -tz / norm : -dz, nz = norm > 0.01 ? tx / norm : dx;
    const half = routeWidth / (2 * Math.max(0.65, nx * -dz + nz * dx));
    yield* section(p, nx, nz, half, i === spine.length - 1 ? end - headLength : arc[i]);
  }
  const nx = -(tip[2] - last[2]) / tail, nz = (tip[0] - last[0]) / tail;
  yield* section(base, nx, nz, arrowWidth / 2, end - headLength, false);
  yield* section(tip, nx, nz, 0, end);
  // À une cassure de pente, trois sommets posés au sol peuvent encore
  // former une corde sous la crête. Vérifier aussi l’intérieur de ces faces.
  const lifts = new Float32Array(positions.length / 3);
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i], b = indices[i + 1], c = indices[i + 2];
    const ya = positions[a * 3 + 1], yb = positions[b * 3 + 1], yc = positions[c * 3 + 1];
    if (Math.max(ya, yb, yc) - Math.min(ya, yb, yc) < 0.045) continue;
    let lift = 0;
    for (const [u, v] of crestSamples) {
      const w = 1 - u - v;
      const x = positions[a * 3] * u + positions[b * 3] * v + positions[c * 3] * w;
      const y = ya * u + yb * v + yc * w;
      const z = positions[a * 3 + 2] * u + positions[b * 3 + 2] * v + positions[c * 3 + 2] * w;
      const ground = surfaceHeight({ x, y: y - surfaceClearance, z });
      if (ground != null) lift = Math.max(lift, ground + surfaceClearance / 2 - y);
    }
    if (lift > 0) {
      lifts[a] = Math.max(lifts[a], lift);
      lifts[b] = Math.max(lifts[b], lift);
      lifts[c] = Math.max(lifts[c], lift);
    }
    yield;
  }
  for (let i = 0; i < lifts.length; i++) positions[i * 3 + 1] += lifts[i];
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(coords), 2));
  geometry.setIndex(indices);
  return geometry;
}

function projectOnRoute(route, x, y, z) {
  const { points, arc, cursor } = route;
  let error = Infinity, progress = 0, segment = cursor, foot = points[cursor];
  for (let i = Math.max(0, cursor - 12); i < Math.min(points.length - 1, cursor + 14); i++) {
    const a = points[i], b = points[i + 1];
    const dx = b[0] - a[0], dz = b[2] - a[2];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz)));
    const px = a[0] + t * dx, py = a[1] + t * (b[1] - a[1]), pz = a[2] + t * dz;
    const score = (px - x) ** 2 + (pz - z) ** 2 + (py - y) ** 2 * 0.5;
    if (score < error) {
      error = score;
      segment = i;
      progress = arc[i] + t * (arc[i + 1] - arc[i]);
      foot = [px, py, pz];
    }
  }
  route.cursor = segment;
  return { progress, error: points.length === 1 ? (foot[0] - x) ** 2 + (foot[2] - z) ** 2 : error, foot };
}

function loadPathfinder(exhibits, onField, onCurve) {
  const controller = new AbortController();
  const worker = new Worker(new URL('./pathfinder.worker.js', import.meta.url), { type: 'module' });
  let heights = null;
  let obstacles = null;
  let pending = null;
  let request = 0;

  worker.onmessage = ({ data }) => {
    if (data.request !== request) return;
    if (data.owner) onField({ heights, obstacles, owner: data.owner });
    else onCurve(data);
  };

  function send() {
    if (!heights || !pending?.length) return;
    worker.postMessage({ request, targets: pending.map(entry => entry.placement.position) });
  }

  async function loadMap(name) {
    const response = await fetch('/assets/models/museum/' + name, { signal: controller.signal });
    if (!response.ok) throw new Error(`Navigation du musée · HTTP ${response.status}`);
    return response.arrayBuffer();
  }

  Promise.all([loadMap('beach-navigation.bin'), loadMap('beach-obstacles.bin')])
    .then(([terrain, collisions]) => {
      if (controller.signal.aborted) return;
      const grid = readGrid(terrain);
      obstacles = new Uint8Array(collisions);
      if (obstacles.length !== grid.length) throw new Error('Collisions du musée incomplètes');
      markExhibits(grid, exhibits);
      heights = grid;
      worker.postMessage({ heights, obstacles });
      send();
    })
    .catch(error => {
      if (!controller.signal.aborted) console.warn('[musée] Navigation locale indisponible', error);
    });

  return {
    select(target) {
      request++;
      pending = target;
      send();
    },
    trace(start, ownerIndex) {
      worker.postMessage({ request, start, ownerIndex });
    },
    dispose() {
      controller.abort();
      worker.terminate();
    },
  };
}

export function createNavigation(exhibits, groundHeight, surfaceHeight = groundHeight) {
  const group = new Group();
  group.name = 'Guidage du musée';
  const rider = uniform(new Vector3()), phase = uniform(0);
  const nearRider = smoothstep(0.7, 3.2, positionWorld.xz.sub(rider.xz).length());

  function createStroke() {
    const opacity = uniform(0), progress = uniform(0), end = uniform(0);
    const coord = uv();
    const side = coord.y.abs();
    const wave = coord.x.sub(end).div(3.6).sub(phase).add(side.mul(0.15)).fract().sub(0.5).abs();
    const material = new MeshBasicNodeMaterial({ side: 2, transparent: true, depthWrite: false });
    const chevrons = smoothstep(0.018, 0.07, wave).oneMinus();
    const fill = mix(color('#1878ff'), color('#86c9ff'), chevrons);
    material.colorNode = mix(fill, color('#b8d5ff'), smoothstep(0.72, 0.87, side));
    material.opacityNode = nearRider.mul(opacity).mul(smoothstep(0, 0.7, coord.x.sub(progress)));
    const mesh = new Mesh(new BufferGeometry(), material);
    mesh.visible = false;
    mesh.renderOrder = 2;
    mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh, opacity, progress, end, route: null };
  }

  let current = createStroke(), previous = createStroke();
  let field = null, destination = null, tracing = false, result = null;
  let cellChecked = -1, yChecked = Infinity, floor = null;
  let transition = -Infinity, lastFrame = null, visibility = 0;
  const pathfinder = typeof Worker === 'function' ? loadPathfinder(exhibits,
    data => { field = data; },
    data => { tracing = false; result = data; },
  ) : null;

  let fitting = null;
  function install({ points, arc, ownerIndex }, geometry, now) {
    const old = previous;
    previous = current;
    current = old;
    current.mesh.geometry.dispose();
    current.mesh.geometry = geometry;
    current.route = { points, arc, ownerIndex, cursor: 0, destination };
    current.end.value = arc.at(-1) || 0;
    current.mesh.visible = points.length > 1;
    previous.fadeFrom = previous.opacity.value;
    transition = now;
  }

  function update(position, candidates, now = performance.now()) {
    if (destination !== candidates) {
      pathfinder?.select(candidates);
      destination = candidates;
      field = result = fitting = null;
      tracing = false;
    }
    rider.value.copy(position);
    phase.value = (now % 2400) / 2400;
    const { x, y, z } = position;
    const cell = cellAt(x, z);
    if (floor == null || cell !== cellChecked || Math.abs(y - yChecked) > 0.5) {
      floor = groundHeight(position);
      cellChecked = cell;
      yChecked = y;
    }
    const ownerIndex = cell >= 0 && field ? field.owner[cell] : -1;
    const valid = ownerIndex >= 0 && floor != null && Math.abs(field.heights[cell] / 100 - floor) <= 2.2;
    const delta = lastFrame === null ? fadeTime : Math.max(0, Math.min(fadeTime, now - lastFrame));
    lastFrame = now;
    visibility = Math.max(0, Math.min(1, visibility + (valid ? delta : -delta) / fadeTime));
    group.visible = visibility > 0;
    if (result) {
      if (valid && result.ownerIndex === ownerIndex && result.points.length &&
        distance(result.points[0], [x, floor, z]) <= 3) {
        const arc = measure(result.points);
        fitting = { ...result, arc, rows: ribbonGeometry(result.points, arc, surfaceHeight) };
      }
      result = null;
    }
    if (fitting && valid && fitting.ownerIndex === ownerIndex) {
      const deadline = performance.now() + 1.25;
      do {
        const row = fitting.rows.next();
        if (row.done) {
          install(fitting, row.value, now);
          fitting = null;
          break;
        }
      } while (performance.now() < deadline);
    } else {
      fitting = null;
    }
    const route = current.route;
    const projection = valid && route && projectOnRoute(route, x, floor, z);
    const needsRoute = valid && (!route || route.destination !== candidates || route.ownerIndex !== ownerIndex
      || projection.error > 1.4 ** 2 || (projection.error > 0.3 ** 2 &&
        !clearSegment([x, floor, z], projection.foot, field.heights, field.obstacles)));
    if (needsRoute && !tracing && !fitting && (now - transition >= fadeTime || route?.ownerIndex !== ownerIndex)) {
      tracing = true;
      pathfinder.trace([x, floor, z], ownerIndex);
    }
    if (projection) current.progress.value = projection.progress;
    const blend = Math.min(1, Math.max(0, (now - transition) / fadeTime));
    current.opacity.value = visibility * blend;
    previous.opacity.value = visibility * (1 - blend) * (previous.fadeFrom ?? 0);
    if (blend >= 1) previous.mesh.visible = false;
    return valid ? candidates[ownerIndex] : null;
  }
  function dispose() {
    pathfinder?.dispose();
    for (const stroke of [current, previous]) {
      stroke.mesh.geometry.dispose();
      stroke.mesh.material.dispose();
    }
  }

  return { group, update, dispose };
}
