import { kr as PerspectiveCamera, no as Vector3 } from '../../vendor/three/core.js';
import { readPngCanvas } from '../../rendering/png-pixels.js';

export function loadParkArtwork() {
  return readPngCanvas(new URL('../../../assets/ui/museum/parc-vue-aerienne.png', import.meta.url));
}

const field = { x: 8, y: 70, width: 984, height: 578 };
const width = 1000, height = 692;
// Pose used to photograph the beach level at 1600 × 940. Project the height
// as well as X/Z so riders and exhibits on elevated ramps stay registered.
const aerialCamera = new PerspectiveCamera(39, 1600 / 940, .3, 2400);
aerialCamera.position.set(-8, 207, 167);
aerialCamera.lookAt(27, 7, 12);
aerialCamera.updateMatrixWorld(true);
const projected = new Vector3();
function photograph(x, y, z) {
  projected.set(x, y, z).project(aerialCamera);
  return { u: (1 + projected.x) / 2, v: (1 - projected.y) / 2 };
}
const ink = '#36243a', paper = '#fff3d4', green = '#245b49', orange = '#c9460f', violet = '#5840bf';

export function printPocketMap({ entries, seen, target, position, park, challenges }, notify) {
  const sheet = document.createElement('canvas');
  sheet.width = width * 1.5; sheet.height = height * 1.5;
  const ctx = sheet.getContext('2d');
  ctx.scale(1.5, 1.5);
  ctx.imageSmoothingQuality = 'high';
  let selected = target ?? entries[0], zoomed = false, marks = [], lastX, lastY, lastZ;
  function text(value, x, y, size, color = ink, weight = 700, maxWidth) {
    ctx.fillStyle = color; ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
    ctx.fillText(value, x, y, maxWidth);
  }
  function dot(x, y, color, radius) {
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#fff8df'; ctx.lineWidth = 2; ctx.stroke();
  }
  // Tampons du plan papier, lisibles même en monochrome.
  const stamps = {
    shop: new Path2D('M-8 -2 L-6 -7 H6 L8 -2 Z M-6 -2 V6 H6 V-2 M-2 6 V1 H2 V6'),
    casino: new Path2D('M-6 -7 H6 Q7 -7 7 -6 V6 Q7 7 6 7 H-6 Q-7 7 -7 6 V-6 Q-7 -7 -6 -7 Z M-4 -4 h1 v1 h-1 Z M0 0 h1 v1 h-1 Z M3 3 h1 v1 h-1 Z'),
    wall: new Path2D('M-8 -6 H8 V6 H-8 Z M-8 0 H8 M-3 -6 V0 M4 -6 V0 M0 0 V6'),
  };
  const stampColors = { shop: '#17599a', casino: '#82375d', wall: '#913a23' };
  function stamp(entry, x, y, radius) {
    ctx.save(); ctx.translate(x, y); ctx.scale(radius / 12, radius / 12);
    ctx.fillStyle = stampColors[entry.id]; ctx.strokeStyle = paper; ctx.lineWidth = 2;
    ctx.fillRect(-12, -12, 24, 24); ctx.strokeRect(-12, -12, 24, 24);
    ctx.lineJoin = 'round'; ctx.stroke(stamps[entry.id]); ctx.restore();
  }
  let challengeMarks = [], legendMarks = [];
  function draw() {
    ctx.fillStyle = paper; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = green; ctx.fillRect(0, 0, width, 64);
    const count = entries.filter(entry => seen.has(entry.id)).length;
    text('PILOUTERIE  ·  ' + count + '/' + entries.length, 20, 24, 15, '#ffe4a8', 850);
    text('Plan du musée', 18, 53, 29, paper, 850);
    if (selected) {
      text(selected.hint ? 'DÉFI · ' + selected.hint : selected === target ? 'PROCHAINE ŒUVRE' : 'REPÈRE', 255, 24, 13, '#ffe4a8', 800, 359);
      text(selected.hint ? selected.name : selected.reference_year + ' · ' + selected.name, 255, 51, 24, paper, 800, 359);
    }
    text(zoomed ? 'Vue d’ensemble' : 'Zoom sur moi', 647, 41, 22, paper, 750);
    text('Ranger ×', 870, 41, 22, paper, 750);
    const legend = [[violet, 'Toi', 24], [orange, 'Prochaine', 100], [green, 'Découverte', 223], [ink, 'À découvrir', 363]];
    for (const [color, label, x] of legend) {
      dot(x, 671, color, 8); text(label, x + 14, 677, 17);
    }
    legendMarks = challenges.map((entry, i) => {
      const x = 533 + 153 * i;
      stamp(entry, x, 671, 10); text(entry.label, x + 17, 677, 17);
      return { x, entry };
    });
    const span = zoomed ? 1 / 2.4 : 1;
    const playerPhoto = photograph(position.x, position.y, position.z);
    const start = value => Math.max(0, Math.min(1 - span, value - span / 2));
    const u0 = start(playerPhoto.u), v0 = start(playerPhoto.v);
    const locate = ({ u, v }) => ({ x: field.x + (u - u0) / span * field.width, y: field.y + (v - v0) / span * field.height });
    ctx.save(); ctx.beginPath(); ctx.rect(field.x, field.y, field.width, field.height); ctx.clip();
    ctx.drawImage(park, u0 * park.width, v0 * park.height, span * park.width, span * park.height,
      field.x, field.y, field.width, field.height);
    marks = entries.map(entry => {
      const p = locate(photograph(...entry.placement.position));
      dot(p.x, p.y, entry === target ? orange : seen.has(entry.id) ? green : ink, entry === target ? 9 : 6);
      if (entry === selected) {
        ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, Math.PI * 2); ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
      }
      return { ...p, entry };
    });
    const obstacles = [...marks, locate(playerPhoto)];
    challengeMarks = challenges.map(entry => {
      const p = locate(photograph(...entry.position));
      if (p.x < field.x || p.x > field.x + field.width || p.y < field.y || p.y > field.y + field.height) return { ...p, entry };
      ctx.font = '800 15px system-ui, sans-serif';
      const w = Math.ceil(ctx.measureText(entry.label).width) + 47, h = 30;
      let best, least = Infinity;
      // Try both sides of the pin, above and below, to keep nearby exhibits readable.
      for (const dy of [-h - 10, 10]) {
        for (const dx of [-16, 16 - w]) {
          const left = Math.max(field.x + 3, Math.min(field.x + field.width - w - 3, p.x + dx));
          const top = Math.max(field.y + 3, Math.min(field.y + field.height - h - 4, p.y + dy));
          const cost = obstacles.filter(o => o.x > left - 9 && o.x < left + w + 9 && o.y > top - 9 && o.y < top + h + 9).length;
          if (cost < least) { best = { left, top, w, h }; least = cost; }
        }
      }
      const { left, top } = best;
      ctx.strokeStyle = ink; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, top + h / 2); ctx.stroke();
      dot(p.x, p.y, stampColors[entry.id], 4);
      ctx.fillStyle = ink; ctx.fillRect(left + 2, top + 3, w, h);
      ctx.fillStyle = entry === selected ? '#ffda80' : paper;
      ctx.fillRect(left, top, w, h); ctx.lineWidth = 2; ctx.strokeRect(left, top, w, h);
      stamp(entry, left + 16, top + h / 2, 12);
      text(entry.label, left + 34, top + 20, 15, ink, 800);
      return { ...p, entry, bounds: best };
    });
    const player = locate(playerPhoto);
    dot(player.x, player.y, violet, 11); dot(player.x, player.y, paper, 2);
    lastX = position.x; lastY = position.y; lastZ = position.z;
    ctx.restore(); ctx.strokeStyle = green; ctx.lineWidth = 1; ctx.strokeRect(field.x, field.y, field.width, field.height);
    // Fold shadows are part of the print and meet the hinges of the mesh.
    for (const x of [width / 3, 2 * width / 3]) {
      const fold = ctx.createLinearGradient(x-7, 0, x+7, 0);
      fold.addColorStop(0, 'transparent'); fold.addColorStop(.48, '#3827351b'); fold.addColorStop(.55, '#fff8de55'); fold.addColorStop(1, 'transparent');
      ctx.fillStyle = fold; ctx.fillRect(x-7, 0, 14, height);
    }
    notify();
  }
  draw();
  function select(entry) {
    if (!entry) return;
    const mark = challengeMarks.find(mark => mark.entry === entry);
    if (mark && (mark.x < field.x || mark.x > field.x + field.width ||
        mark.y < field.y || mark.y > field.y + field.height)) zoomed = false;
    selected = entry; draw();
  }
  function toggleZoom() { zoomed = !zoomed; draw(); }
  function tap(u, v) {
    const x = u * width, y = v * height;
    if (y < 64 && x >= 842) return 'close';
    if (y < 64 && x >= 620) { toggleZoom(); return; }
    if (y > field.y + field.height) {
      select(legendMarks.find(mark => x >= mark.x - 13 && x < mark.x + 123)?.entry);
      return;
    }
    if (x < field.x || x > field.x + field.width || y < field.y || y > field.y + field.height) return;
    const pin = challengeMarks.find(({ x: px, y: py, bounds }) => bounds && (
      (Math.abs(x - px) <= 7 && Math.abs(y - py) <= 7) ||
      (x >= bounds.left && x <= bounds.left + bounds.w && y >= bounds.top && y <= bounds.top + bounds.h)
    ));
    if (pin) { select(pin.entry); return; }
    let distance = 25, nearest;
    for (const mark of marks) {
      const d = Math.hypot(x - mark.x, y - mark.y);
      if (d < distance) { distance = d; nearest = mark.entry; }
    }
    select(nearest);
  }
  return { sheet, tap, toggleZoom, select, get selected() { return selected; },
    update() { if (Math.hypot(position.x-lastX, position.y-lastY, position.z-lastZ) > .3) draw(); },
  };
}
