import { printPocketMap } from './pocket-print.js';
import { no as Vector3, Wr as Quaternion, qt as Group, ar as Mesh, jr as PlaneGeometry, or as MeshBasicMaterial, L as CanvasTexture, Qi as SRGBColorSpace } from '../../vendor/three/core.js';

export const pocketOpeningMs = 745;
let active = null;
const up = new Vector3(0, 1, 0);
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

function foldedPaper(texture, park) {
  const paper = new Group(), folds = [], geometries = [];
  paper.name = 'Plan de poche';
  texture.colorSpace = SRGBColorSpace;
  const front = new MeshBasicMaterial({ map: texture });
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 532;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff3d4'; ctx.fillRect(0, 0, 256, 532);
  ctx.fillStyle = '#245b49'; ctx.fillRect(0, 0, 256, 118);
  ctx.font = 'bold 25px system-ui'; ctx.fillStyle = '#fff3d4'; ctx.fillText('PILOUTERIE', 16, 72);
  ctx.drawImage(park, 450, 180, 680, 680, 0, 119, 256, 256);
  ctx.fillStyle = '#36243a'; ctx.font = 'bold 27px system-ui'; ctx.fillText('Plan de poche', 15, 447);
  const backTexture = new CanvasTexture(canvas);
  backTexture.colorSpace = SRGBColorSpace;
  const back = new MeshBasicMaterial({ color: 0xfffcf4, map: backTexture });
  for (let i = 0; i < 3; i++) {
    const hinge = new Group(), face = new PlaneGeometry(.13, .27), uv = face.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / 3);
    geometries.push(face);
    const panel = new Mesh(face, front);
    const reverse = new PlaneGeometry(.13, .27);
    geometries.push(reverse);
    const cover = new Mesh(reverse, back);
    cover.rotation.y = Math.PI;
    cover.position.z = -.0005;
    panel.add(cover);
    panel.position.x = .065;
    hinge.position.x = i ? .13 : -.195;
    hinge.add(panel);
    (folds.at(-1) ?? paper).add(hinge);
    folds.push(hinge);
  }
  return { paper, folds, dispose() {
    paper.removeFromParent();
    for (const geometry of geometries) geometry.dispose();
    front.dispose(); back.dispose(); backTexture.dispose();
  } };
}

export function startPocketView(scene, root, reducedMotion, cartography) {
  let texture;
  const print = printPocketMap(cartography, () => { if (texture) texture.needsUpdate = true; });
  const bones = new Map();
  root?.traverse(node => { if (node.isBone) bones.set(node.name, node); });
  texture = new CanvasTexture(print.sheet);
  const prop = foldedPaper(texture, cartography.park);
  scene.add(prop.paper);
  const pose = { ...prop, root, bones, position: cartography.position, rotation: cartography.rotation,
    start: performance.now(), opening: !reducedMotion, onFrame: null, waitingForGpu: false };
  active = pose;
  return {
    print,
    animateOpening: !reducedMotion,
    trackOpening(onFrame) {
      pose.start = performance.now();
      pose.onFrame = onFrame;
    },
    finishOpening() {
      pose.opening = false;
      pose.onFrame = null;
    },
    dispose() {
      pose.onFrame = null;
      if (active === pose) active = null;
      pose.dispose();
      texture.dispose();
    },
  };
}

function confirmPocketFrame(pose, pipeline) {
  if (!pose.onFrame || pose.waitingForGpu) return;
  const queue = pipeline.renderer.backend?.device?.queue;
  if (!queue) { pose.onFrame(); return; }
  // Submitted frames can queue up behind a stalled GPU. Only a completed
  // submission extends the grace period, with at most one fence in flight.
  pose.waitingForGpu = true;
  queue.onSubmittedWorkDone().then(() => {
    pose.waitingForGpu = false;
    pose.onFrame?.();
  }, () => { pose.onFrame = null; });
}

// Apply the pose only to the rendered frame. The skate camera, physics and animation
// mixer retain their own transforms, including when a trick is interrupted.
export function drawPocketView(camera, pipeline) {
  if (!active) return pipeline.render();
  const pose = active;
  const { root, paper, folds, start } = pose;
  const bone = name => pose.bones.get(name);
  const head = bone('Head'), hip = bone('Hip'), left = bone('Arm_UpperL'), right = bone('Arm_UpperR');
  const point = node => node.getWorldPosition(new Vector3());
  const side = left && right ? point(right).sub(point(left)) : new Vector3(1, 0, 0).applyQuaternion(active.rotation);
  side.y = 0; side.normalize();
  const forward = new Vector3().crossVectors(up, side);
  const offset = (origin, x, y, z) => origin.clone().addScaledVector(side, x).addScaledVector(up, y).addScaledVector(forward, z);
  const elapsed = pose.opening ? Math.min(performance.now() - start, pocketOpeningMs) : pocketOpeningMs;
  const reach = ease(elapsed / 220), lift = ease((elapsed - 165) / 495), unfold = ease((elapsed - 370) / 375);
  const headPoint = head ? point(head) : offset(active.position, 0, .64, 0);
  const hipPoint = hip ? point(hip) : offset(active.position, 0, .27, 0);
  const eye = offset(headPoint, 0, .09, .17);
  const pocket = offset(hipPoint, .16, -.045, .045);
  const center = pocket.clone().lerp(offset(headPoint, 0, -.17, .42), lift);
  paper.position.copy(center); paper.lookAt(eye);
  paper.rotateY(Math.PI * (1 - unfold));
  paper.scale.setScalar(reach * (.28 + .72 * lift));
  folds[1].rotation.y = (1 - unfold) * 2.85;
  folds[2].rotation.y = -(1 - unfold) * 2.85;
  paper.updateWorldMatrix(true, false);
  const saved = [];
  function aim(node, from, to) {
    if (from.lengthSq() < 1e-8 || to.lengthSq() < 1e-8) return;
    const parent = node.parent.getWorldQuaternion(new Quaternion());
    const turn = new Quaternion().setFromUnitVectors(from.normalize(), to.normalize());
    saved.push([node, node.position.clone(), node.quaternion.clone()]);
    node.quaternion.premultiply(parent.clone().invert().multiply(turn).multiply(parent));
    node.updateWorldMatrix(false, true);
  }
  for (const [suffix, sign] of [['R', 1], ['L', -1]]) {
    const upper = bone('Arm_Upper' + suffix), lower = bone('Arm_Lower' + suffix), hand = bone('Hand_IK' + suffix);
    if (!upper || !lower || !hand) continue;
    const shoulder = point(upper), elbow = point(lower), wrist = point(hand);
    // Grip the back of the lower corners so the gloves never hide the legend.
    const grip = paper.localToWorld(new Vector3(sign * .20 * unfold, -.116 * unfold, -.032 * unfold));
    const target = wrist.clone().lerp(grip, sign > 0 ? reach : lift);
    const direction = target.clone().sub(shoulder), len = Math.max(.001, direction.length());
    direction.divideScalar(len);
    const a = shoulder.distanceTo(elbow), b = elbow.distanceTo(wrist);
    const along = Math.max(-a, Math.min(a, (a*a - b*b + len*len) / (2*len)));
    const bend = side.clone().multiplyScalar(sign).addScaledVector(up, -.9);
    bend.addScaledVector(direction, -bend.dot(direction)).normalize();
    const elbowTarget = shoulder.clone().addScaledVector(direction, along).addScaledVector(bend, Math.sqrt(Math.max(0, a*a-along*along)));
    const lowerAxis = wrist.clone().sub(elbow);
    const lowerRotation = lower.getWorldQuaternion(new Quaternion());
    aim(upper, elbow.clone().sub(shoulder), elbowTarget.sub(shoulder));
    lowerAxis.applyQuaternion(lowerRotation.invert()).applyQuaternion(lower.getWorldQuaternion(new Quaternion()));
    aim(lower, lowerAxis, target.clone().sub(point(lower)));
    saved.push([hand, hand.position.clone(), hand.quaternion.clone()]);
    hand.position.copy(hand.parent.worldToLocal(target));
  }
  const pos = camera.position.clone(), rot = camera.quaternion.clone(), zoom = camera.zoom;
  const approach = ease((elapsed - 65) / 620);
  camera.position.copy(eye); camera.lookAt(center); const readingRotation = camera.quaternion.clone();
  camera.position.lerpVectors(pos, eye, approach); camera.quaternion.slerpQuaternions(rot, readingRotation, approach);
  // Fit both paper edges even in portrait; the camera stays at eye level.
  const frustumHeight = 2 * eye.distanceTo(center) * Math.tan(camera.fov * Math.PI / 360);
  const readZoom = Math.min(.84 * frustumHeight / .27, .94 * frustumHeight * camera.aspect / .39);
  camera.zoom = zoom + (readZoom - zoom) * approach; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  try {
    const frame = pipeline.render();
    confirmPocketFrame(pose, pipeline);
    return frame;
  } finally {
    camera.position.copy(pos); camera.quaternion.copy(rot); camera.zoom = zoom;
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    for (const [node, p, q] of saved) { node.position.copy(p); node.quaternion.copy(q); }
    if (saved.length) root.updateWorldMatrix(true, true);
  }
}
