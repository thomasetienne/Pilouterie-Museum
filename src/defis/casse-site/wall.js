import { jetons } from '../shared/jetons.js';
import {
  qt as Group, ar as Mesh, or as MeshBasicMaterial, qi as RingGeometry,
  no as Vector3, Wr as Quaternion,
} from '../../vendor/three/core.js';
import { brickGeometry, brickPolygons, outline, prismPoints, radius, wallMaterials } from './wall-model.js';

// Just inside the fixed metal rim of the beach level's vault_entrance mesh.
const center = new Vector3(-78.36, 18.255, 5.405);
const yaw = Math.PI / 4;
const rotation = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw);
const outward = new Vector3(Math.sin(yaw), 0, Math.cos(yaw));
const inverseRotation = rotation.clone().invert();
const stationary = { x: 0, y: 0, z: 0 };
const breakSpeed = 3.2;
const debrisCollisionDelay = 0.32;
const assemblyDuration = 1.48;
const interactionDistance = 24;
const rebuildClearance = 0.15;

// Garder la récompense du passage déjà découverte dans les sauvegardes précédentes.
const discoveryKey = 'pilouterie.secret-wall';
let awardedThisSession = false;

function rewardDiscovery() {
  if (awardedThisSession) return;
  awardedThisSession = true;
  try {
    if (localStorage.getItem(discoveryKey) === '1') return;
    localStorage.setItem(discoveryKey, '1');
  } catch { /* La récompense reste unique pendant cette session. */ }
  jetons.gagner(5, 'Mur des Archives brisé');
  window.dispatchEvent(new CustomEvent('pilou:secret-wall', {
    detail: { zone: 'archives-2046', reward: 5, position: center.toArray() },
  }));
}

export function createCasseSiteWall({ parent, world, rapier, wallGroups, debrisGroups, solidDebrisGroups }) {
  const root = new Group();
  root.name = 'Casse-site';
  const face = new Group();
  face.position.copy(center);
  face.quaternion.copy(rotation);
  root.add(face);

  const polygons = brickPolygons();
  const materials = wallMaterials(polygons);
  const fragments = polygons.map(polygon => {
    const rest = new Vector3();
    for (const [x, y] of polygon) { rest.x += x; rest.y += y; }
    rest.multiplyScalar(1 / polygon.length);
    const mesh = new Mesh(brickGeometry(polygon, rest), [materials.face, materials.edge]);
    const points = prismPoints(polygon.map(([x, y]) => [(x - rest.x) * 0.98, (y - rest.y) * 0.98]));
    const destination = rest.clone().applyQuaternion(rotation).add(center);
    const delay = (rest.y + radius) * 0.045 + (rest.x + radius) * 0.01;
    return {
      mesh, rest, destination, delay, points,
      previous: new Vector3(), previousRotation: new Quaternion(), body: null, solid: false,
    };
  });

  const collider = world.createCollider(rapier.ColliderDesc.convexHull(prismPoints(outline))
    .setTranslation(center.x, center.y, center.z)
    .setRotation(rotation)
    .setCollisionGroups(wallGroups)
    .setFriction(0));
  const pulseGeometry = new RingGeometry(0.82, 1, 40);
  const pulseMaterial = new MeshBasicMaterial({
    color: 0xffc772, transparent: true, depthWrite: false, toneMapped: false,
  });
  const pulse = new Mesh(pulseGeometry, pulseMaterial);
  pulse.visible = false;
  face.add(pulse);
  parent.add(root);

  let state = 'intact';
  let age = 0;
  let collisionDelay = 0;
  let anchor = null;
  let riderBody = null;
  const anchorTarget = center.clone().add(new Vector3(0, -2.35, 0));
  const projection = new Vector3();
  const anchorPoint = () => anchor;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const localHit = new Vector3();
  const bounce = new Vector3();
  const position = new Vector3();
  const rotationNow = new Quaternion();

  function stopDebris() {
    for (const fragment of fragments) {
      if (fragment.body) world.removeRigidBody(fragment.body);
      fragment.body = null;
    }
  }

  function reset() {
    for (const { mesh, rest } of fragments) {
      mesh.position.copy(rest);
      mesh.quaternion.identity();
      mesh.scale.setScalar(1);
      face.add(mesh);
    }
    pulse.visible = false;
    age = 0;
    state = 'intact';
    collider.setEnabled(true);
  }

  function shatter(hit, normalSpeed) {
    state = 'broken';
    rewardDiscovery();
    age = 0;
    collisionDelay = debrisCollisionDelay;
    collider.setEnabled(false);
    const direction = Math.sign(normalSpeed);
    localHit.copy(hit).sub(center).applyQuaternion(inverseRotation);
    pulse.visible = !reducedMotion;
    pulse.position.set(localHit.x, localHit.y, -direction * 0.23);
    pulse.rotation.y = direction > 0 ? Math.PI : 0;
    pulse.scale.setScalar(0.25);

    for (const [index, fragment] of fragments.entries()) {
      const { mesh, rest, destination, points, previous, previousRotation } = fragment;
      position.copy(destination);
      previous.copy(position);
      previousRotation.copy(rotation);
      mesh.position.copy(position);
      mesh.quaternion.copy(rotation);
      root.add(mesh);

      const distance = Math.hypot(rest.x - localHit.x, rest.y - localHit.y);
      const near = 1 - Math.min(1, distance / 9);
      const speed = 3.3 + Math.min(Math.abs(normalSpeed), 14) * (0.28 + near * 0.35);
      // The centre gives way, while some outer bricks kick back into view.
      const recoil = distance > 4 && index % 3 === 0;
      const forwardSpeed = direction * (recoil ? -speed * 0.55 : speed);
      bounce.set(
        (rest.x - localHit.x) * (0.48 + near * 0.35),
        2.2 + near * 4.7 + Math.sin(index * 3.4) * 1.4,
        forwardSpeed,
      ).applyQuaternion(rotation);
      const body = world.createRigidBody(rapier.RigidBodyDesc.dynamic()
        .setTranslation(position.x, position.y, position.z)
        .setRotation(rotation)
        .setLinvel(bounce.x, bounce.y, bounce.z)
        .setAngvel({ x: Math.cos(index * 2.3) * 8, y: Math.sin(index * 4.1) * 5, z: Math.sin(index * 2.8) * 7 })
        .setLinearDamping(0.28)
        .setAngularDamping(0.52)
        .setGravityScale(0.78)
        .setCcdEnabled(true));
      world.createCollider(rapier.ColliderDesc.convexHull(points)
        .setCollisionGroups(debrisGroups)
        .setFriction(0.72)
        .setRestitution(0.44), body);
      fragment.body = body;
      fragment.solid = false;
    }
  }

  function beforeStep(rider, step) {
    riderBody = rider;
    if (state === 'rebuilding') return;
    const capsule = rider?.isEnabled() && rider.numColliders() ? rider.collider(0) : null;
    if (state === 'broken') {
      collisionDelay -= step;
      for (const fragment of fragments) {
        const { body, previous, previousRotation } = fragment;
        previous.copy(body.translation());
        previousRotation.copy(body.rotation());
        if (fragment.solid || collisionDelay > 0) continue;
        // Let the rider clear the opening before adding the bricks to their collision queries.
        const brick = body.collider(0);
        if (capsule && brick.contactCollider(capsule, rebuildClearance)) continue;
        brick.setCollisionGroups(solidDebrisGroups);
        fragment.solid = true;
      }
      return;
    }
    if (!capsule) return;
    const velocity = rider.linvel();
    const normalSpeed = outward.dot(velocity);
    if (Math.abs(normalSpeed) < breakSpeed) return;
    const at = capsule.translation();
    if (Math.hypot(at.x - center.x, at.y - center.y, at.z - center.z) > 8) return;
    // Give the query pipeline one step to drop the disabled collider before the rider reaches it.
    const impact = collider.castCollider(stationary, capsule, velocity, 0, step * 2.2, true);
    if (impact) shatter(position.copy(at).addScaledVector(velocity, impact.time_of_impact), normalSpeed);
  }

  function occupied() {
    if (!riderBody?.isEnabled() || !riderBody.numColliders()) return false;
    return collider.contactCollider(riderBody.collider(0), rebuildClearance) !== null;
  }

  function rebuild() {
    if (state !== 'broken' || occupied()) return;
    state = 'rebuilding';
    age = 0;
    anchor = null;
    pulse.visible = false;
    stopDebris();
    for (const { mesh, previous, previousRotation } of fragments) {
      previous.copy(mesh.position);
      previousRotation.copy(mesh.quaternion);
    }
  }

  function update(delta, interpolation) {
    if (state === 'intact') return;
    const dt = Math.min(delta, 0.1);
    age += dt;
    if (state === 'rebuilding') {
      for (const { mesh, destination, delay, previous, previousRotation } of fragments) {
        const elapsed = reducedMotion ? age : age - delay;
        const t = Math.max(0, Math.min(1, elapsed / (reducedMotion ? 0.25 : 0.9)));
        const ease = t * t * (3 - 2 * t);
        mesh.position.copy(previous).lerp(destination, ease);
        if (!reducedMotion) mesh.position.y += Math.sin(Math.PI * ease) * 1.25;
        mesh.quaternion.copy(previousRotation).slerp(rotation, ease);
      }
      if (age >= (reducedMotion ? 0.25 : assemblyDuration) && !occupied()) reset();
      return;
    }

    for (const { mesh, body, previous, previousRotation } of fragments) {
      mesh.position.copy(previous).lerp(body.translation(), interpolation);
      mesh.quaternion.copy(previousRotation).slerp(rotationNow.copy(body.rotation()), interpolation);
    }
    if (pulse.visible) {
      const progress = age / 0.36;
      pulse.scale.setScalar(0.25 + 2.6 * progress);
      pulseMaterial.opacity = Math.max(0, (1 - progress) * 0.9);
      pulse.visible = progress < 1;
    }
  }

  function updateInteraction(camera, canvas, player, inBeach) {
    anchor = null;
    if (!inBeach || !player || age < 0.45 || state !== 'broken') return;
    if (Math.hypot(player.x - center.x, player.z - center.z) > interactionDistance
      || Math.abs(player.y - anchorTarget.y) > 4.8 || occupied()) return;

    projection.copy(anchorTarget).project(camera);
    const rect = canvas.getBoundingClientRect();
    const inView = Math.abs(projection.x) < 0.86 && Math.abs(projection.y) < 0.84 && Math.abs(projection.z) < 1;
    anchor = {
      x: rect.left + rect.width * (inView ? 0.5 + projection.x / 2 : 0.5),
      y: inView ? rect.top + rect.height * (0.5 - projection.y / 2) : rect.bottom - 70,
      r: 0,
    };
  }

  reset();
  return {
    beforeStep, update, updateInteraction,
    mapMarker() {
      return { position: center.toArray(), broken: state !== 'intact' };
    },
    interaction: {
      id: 'casse-site:reconstruire',
      label: 'Reconstruire le mur',
      accessibleLabel: 'Reconstruire le mur',
      position: anchorTarget,
      tall: 1.15,
      anchor: () => anchor ? anchorPoint : null,
      start: rebuild,
    },
    dispose() {
      stopDebris();
      world.removeCollider(collider, false);
      root.removeFromParent();
      for (const { mesh } of fragments) mesh.geometry.dispose();
      materials.dispose();
      pulseGeometry.dispose();
      pulseMaterial.dispose();
    },
  };
}
