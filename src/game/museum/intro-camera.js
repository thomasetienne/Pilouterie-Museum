import { no as Vector3, Wr as Quaternion } from '../../vendor/three/core.js';

const listeners = new Set();
let playing = false;
let actor;
let time = 0;
let reduced = false;
export const introIsOpen = () => playing;
export function subscribeIntro(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export function setIntroOpen(open) {
  playing = open;
  time = 0;
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const listener of listeners) listener();
}
export const introHasActor = () => playing && Boolean(actor?.visible);
export function setIntroTime(seconds) { time = seconds; }
export function registerIntroActor(group) {
  actor = group;
  return () => { if (actor === group) actor = null; };
}
export function introSeconds() { return time; }

// The guide stands on the beach promenade. Both camera positions are on the
// open side of the promenade, with the park visible behind the guide.
export const introDuration = 18.755875;
// Read the destination chosen by the same navigation logic as the blue route.
let destination;
export function setIntroDestination(position) { destination = position; }
export function getIntroDestination() { return destination; }
export const guideMark = [-32, 7, 61];
const eye = new Vector3(), aim = new Vector3();
const savedEye = new Vector3(), savedRotation = new Quaternion();
export function drawIntroView(camera, pipeline, normalView) {
  if (!introHasActor()) return normalView(camera, pipeline);
  const u = reduced ? .86 : Math.min(time / introDuration, 1);
  const dolly = u * u * (3 - 2 * u);
  const angle = 1.25 - dolly * 1.12;
  const portrait = camera.aspect < 0.85;
  const distance = (portrait ? 4.4 : 4.1) * (1 - dolly) + (portrait ? 2.45 : 1.95) * dolly;
  const x = actor.position.x, y = actor.position.y, z = actor.position.z;
  eye.set(x - Math.sin(angle) * distance, y + 1.65 - .27 * dolly, z + Math.cos(angle) * distance);
  aim.set(x + (portrait ? 0 : .12) * (1 - dolly), y + .95 + .11 * dolly, z);
  savedEye.copy(camera.position);
  savedRotation.copy(camera.quaternion);
  const fov = camera.fov, zoom = camera.zoom;
  try {
    camera.position.copy(eye);
    camera.lookAt(aim);
    camera.fov = 43;
    camera.zoom = 1;
    camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    return pipeline.render();
  } finally {
    camera.position.copy(savedEye); camera.quaternion.copy(savedRotation);
    camera.fov = fov; camera.zoom = zoom;
    camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  }
}
