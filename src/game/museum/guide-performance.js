import { speech } from './intro-dialogue.js';
import { getIntroDestination } from './intro-camera.js';
import { makeGuideProps } from './guide-props.js';
import { no as Vector3, Wr as Quaternion } from '../../vendor/three/core.js';

const up = new Vector3(0, 1, 0);
function ramp(t, a, b) {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
}
function gesture(t, enter, peak, release, exit) {
  return ramp(t, enter, peak) * (1 - ramp(t, release, exit));
}

// The gloves are attached to independent IK targets. Move the upper arm,
// elbow and glove together, retaining the proportions of the player's rig.
function makeArm(root, side) {
  const upper = root.getObjectByName('Arm_Upper' + side);
  const lower = root.getObjectByName('Arm_Lower' + side);
  const glove = root.getObjectByName('Hand_IK' + side);
  if (!upper || !lower || !glove) return null;
  const shoulder = new Vector3(), elbow = new Vector3(), wrist = new Vector3();
  const axis = new Vector3(), bend = new Vector3(), newElbow = new Vector3(), goal = new Vector3();
  const from = new Vector3(), to = new Vector3(), rotation = new Quaternion(), parent = new Quaternion();
  const originalBend = new Vector3(), inverse = new Quaternion();
  const before = new Quaternion(), after = new Quaternion(), palm = new Quaternion();
  function turn(bone, origin, previous, next) {
    from.subVectors(previous, origin).normalize(); to.subVectors(next, origin).normalize();
    bone.parent.getWorldQuaternion(parent);
    rotation.setFromUnitVectors(from, to);
    bone.quaternion.premultiply(rotation.premultiply(inverse.copy(parent).invert()).multiply(parent));
    bone.updateWorldMatrix(false, true);
  }
  return (lift, reach, spread, outward, forward, target, weight = 0) => {
    if (!weight && lift === 0 && reach === 0 && spread === 0) return;
    upper.getWorldPosition(shoulder); lower.getWorldPosition(elbow); glove.getWorldPosition(wrist);
    lower.getWorldQuaternion(before); glove.getWorldQuaternion(palm);
    const a = shoulder.distanceTo(elbow), b = elbow.distanceTo(wrist);
    if (a < .001 || b < .001) return;
    goal.copy(wrist).addScaledVector(up, lift).addScaledVector(forward, reach).addScaledVector(outward, spread);
    if (weight) goal.lerp(target, weight);
    const travel = goal.distanceTo(wrist);
    axis.subVectors(goal, shoulder);
    const d = Math.max(Math.abs(a-b)+.0001, Math.min(a+b-.0001, axis.length()));
    axis.normalize(); goal.copy(shoulder).addScaledVector(axis, d);
    bend.copy(outward).addScaledVector(up,-.6);
    bend.addScaledVector(axis,-bend.dot(axis)).normalize();
    originalBend.subVectors(elbow, shoulder);
    originalBend.addScaledVector(axis, -originalBend.dot(axis));
    if (originalBend.lengthSq() > .000001) {
      const influence = ramp(travel, 0, .21);
      bend.lerp(originalBend.normalize(), 1 - influence).normalize();
    }
    const along = (a*a - b*b + d*d) / (2*d);
    newElbow.copy(shoulder).addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along)));
    // Carry the original wrist into the rotated elbow's frame before aiming the forearm.
    wrist.sub(elbow).applyQuaternion(inverse.copy(before).invert());
    turn(upper, shoulder, elbow, newElbow);
    lower.getWorldPosition(elbow); lower.getWorldQuaternion(after);
    wrist.applyQuaternion(after).add(elbow);
    turn(lower, elbow, wrist, goal);
    glove.position.copy(glove.parent.worldToLocal(goal));
    lower.getWorldQuaternion(after);
    glove.parent.getWorldQuaternion(parent);
    glove.quaternion.copy(parent.invert()).multiply(after).multiply(before.invert()).multiply(palm);
  };
}

// The rider has rigid gloves. Align the glove's long axis with the reach while
// preserving the authored roll instead of trying to animate nonexistent fingers.
function makeGloveAim(root, side) {
  const wrist = root.getObjectByName('Hand_IK' + side);
  const hand = root.getObjectByName('Hand' + side);
  if (!hand || !wrist) return () => {};
  const axis = new Vector3();
  const relative = new Quaternion(), world = new Quaternion(), parent = new Quaternion();
  const neutral = new Quaternion();
  return (direction, amount) => {
    if (!amount) return;
    axis.set(0,1,0).applyQuaternion(hand.getWorldQuaternion(world));
    relative.setFromUnitVectors(axis, direction);
    neutral.identity().slerp(relative,amount);
    wrist.parent.getWorldQuaternion(parent);
    wrist.quaternion.premultiply(world.copy(parent).invert().multiply(neutral).multiply(parent));
  };
}

export function createGuidePerformance(root, clip, mixer, stage) {
  const idle = clip('Stand Idle');
  const action = idle && mixer.clipAction(idle).play();
  if (action) action.paused = true;
  const props = makeGuideProps(stage);
  const head = root.getObjectByName('Head'), chest = root.getObjectByName('Chest');
  const right = root.getObjectByName('Arm_UpperR'), left = root.getObjectByName('Arm_UpperL');
  const rightHand = root.getObjectByName('Hand_IKR'), leftHand = root.getObjectByName('Hand_IKL');
  const aimRight = makeGloveAim(root,'R'), aimLeft = makeGloveAim(root,'L');
  const moveRight = makeArm(root,'R'), moveLeft = makeArm(root,'L');
  const lateral = new Vector3(), forward = new Vector3(), leftward = new Vector3();
  const a = new Vector3(), b = new Vector3(), direction = new Vector3();
  const caseCenter = new Vector3(), gripR = new Vector3(), gripL = new Vector3();
  const pointingWrist = new Vector3(), releaseLocation = new Vector3();
  const releaseRotation = new Quaternion(), worldRotation = new Quaternion();
  const palm = root.getObjectByName('HandL') ?? leftHand;
  if (palm) {
    // Measured on the skinned glove: the thumb pad and the index curl sit
    // on opposite sides of this slot. Mount the spine just inside the web.
    palm.add(props.book);
    props.book.quaternion.set(.61307,.21453,.35918,.67016).normalize();
    const contactOnCover = new Vector3(-.0781,-.0991,0);
    props.book.position.set(.04472,.12106,.03792)
      .sub(contactOnCover.applyQuaternion(props.book.quaternion));
  }
  let released = false;
  const bones = [head, chest, right, left, rightHand, leftHand,
    root.getObjectByName('Arm_LowerR'), root.getObjectByName('Arm_LowerL')].filter(Boolean);
  const base = bones.map(bone => ({ position: bone.position.clone(), rotation: bone.quaternion.clone() }));

  const yawRotation = new Quaternion(), jointParent = new Quaternion();
  function turnToward(joint, radians) {
    if (!joint || !radians) return;
    joint.parent.getWorldQuaternion(jointParent);
    yawRotation.setFromAxisAngle(up,radians);
    joint.quaternion.premultiply(worldRotation.copy(jointParent).invert().multiply(yawRotation).multiply(jointParent));
  }
  function update(t) {
    bones.forEach((bone,i) => {
      bone.position.copy(base[i].position);
      bone.quaternion.copy(base[i].rotation);
    });
    if (action) action.time = t % idle.duration;
    mixer.update(0);
    bones.forEach((bone,i) => {
      base[i].position.copy(bone.position);
      base[i].rotation.copy(bone.quaternion);
    });
    if (!right || !left || !rightHand || !leftHand) return;
    const lift = ramp(t, speech.packing-.32, speech.crate-.18);
    const brace = gesture(t, speech.floor-.37, speech.floor, speech.drop-.14, speech.drop);
    const carry = 1 - ramp(t, speech.drop, speech.drop+.21);
    const fall = gesture(t, speech.drop-.06, speech.drop+.24, speech.drop+.40, speech.afterwards+.38);
    const overlook = gesture(t, speech.returning+.35, speech.above, speech.park+.3, speech.floor);
    const sweep = gesture(t, speech.afterwards+.28, speech.pieces, speech.pieces+.55, speech.rider);
    const you = gesture(t, speech.rider-.15, speech.rider+.18, speech.rider+.43, speech.board);
    const board = gesture(t, speech.board-.25, speech.board+.10, speech.board+.33, speech.me);
    const showBook = gesture(t, speech.me-.16, speech.notebook-.02, speech.year+.12, speech.year+.76);
    const point = ramp(t, speech.follow-.18, speech.arrow);
    head?.rotateX(.18*fall + .12*board + .09*showBook - .11*overlook);
    head?.rotateY(.34*overlook + .23*sweep);
    chest?.rotateY(.18*sweep);
    right.getWorldPosition(lateral);
    left.getWorldPosition(a);
    lateral.sub(a); lateral.y = 0; lateral.normalize();
    forward.crossVectors(up,lateral);
    leftward.copy(lateral).negate();

    // Choose the arm on the destination side, so the reach never crosses the chest.
    const dest = getIntroDestination();
    if (dest) direction.copy(dest).sub(stage.position);
    else direction.copy(forward);
    direction.y = 0; direction.normalize();
    const side = direction.dot(lateral);
    const glance = ramp(t, speech.follow-.56, speech.follow-.06);
    const yaw = Math.atan2(forward.z*direction.x-forward.x*direction.z,forward.dot(direction));
    turnToward(chest,Math.max(-.37,Math.min(.37,yaw*.36))*glance);
    turnToward(head,Math.max(-.70,Math.min(.70,yaw*.64))*glance);
    right.getWorldPosition(a); left.getWorldPosition(b);
    caseCenter.lerpVectors(a,b,.5).addScaledVector(forward,.30 + .045*lift);
    caseCenter.y -= .23 - .13*lift + .035*brace;
    // The box defines two fixed contact points on its lower side rails.
    gripR.copy(caseCenter).addScaledVector(lateral,.251);
    gripL.copy(caseCenter).addScaledVector(lateral,-.251);
    gripR.y -= .055; gripL.y -= .055;
    const windup = gesture(t,speech.follow-.45,speech.follow-.20,speech.follow-.13,speech.follow+.13);
    const pointingRight = side >= 0;
    (pointingRight ? right : left).getWorldPosition(pointingWrist);
    pointingWrist.addScaledVector(direction,.45);
    pointingWrist.y += .038 + .035*gesture(t,speech.follow,speech.arrow-.1,speech.arrow,speech.arrow+.25);
    const aimR = pointingRight && point > 0, aimL = !pointingRight && point > 0;
    moveRight?.(-.08*fall+.23*you-.05*board+.10*windup,
      .31*you+.28*board-.10*windup, .20*fall, lateral,forward,
      aimR ? pointingWrist : gripR, aimR ? point : carry);
    moveLeft?.(-.08*fall+.28*sweep+.33*showBook+.10*windup,
      .17*sweep+.22*showBook-.10*windup, .20*fall+.31*sweep-.10*showBook,leftward,forward,
      aimL ? pointingWrist : gripL, aimL ? point : carry);

    if (carry) {
      aimRight(a.copy(forward).addScaledVector(lateral,-.48).normalize(),carry*.8);
      aimLeft(a.copy(forward).addScaledVector(lateral,.48).normalize(),carry*.8);
    }
    if (point) (pointingRight ? aimRight : aimLeft)(direction,point);
    props.crate.visible = true;
    if (t <= speech.drop || !released) {
      // Capture the world pose once. Moving the hands or turning the body after
      // release must not drag the box through the air or around the floor.
      releaseLocation.copy(caseCenter);
      releaseRotation.setFromAxisAngle(up,Math.atan2(lateral.x, lateral.z) - Math.PI / 2);
      released = t >= speech.drop;
    }
    const elapsed = Math.max(0, t - speech.drop);
    const floor = stage.position.y + .134;
    const impact = Math.sqrt(2 * Math.max(0, releaseLocation.y - floor) / 9.81);
    const flight = Math.min(elapsed, impact);
    const bounce = Math.min(.20,Math.max(0,elapsed-impact));
    a.copy(releaseLocation);
    // Drop slightly away from the shoes. The short rebound loses all its speed.
    a.addScaledVector(b.set(0,0,1).applyQuaternion(releaseRotation),-.16*(flight+bounce));
    a.y -= 4.905*flight*flight;
    a.y += 4.905*bounce*(.20-bounce);
    const tilt = -.32*ramp(elapsed,0,impact || .01)*(1-ramp(elapsed,impact,impact+.2));
    // Keep the low corner in contact as the case rocks back onto its base.
    a.y += (.215*Math.abs(Math.sin(tilt)) + .133*(Math.cos(tilt)-1))*ramp(elapsed,0,impact || .01);
    props.crate.position.copy(stage.worldToLocal(a));
    props.crate.quaternion.copy(stage.getWorldQuaternion(worldRotation).invert()).multiply(releaseRotation);
    props.crate.rotateZ(tilt);

    if (showBook) turnToward(leftHand,.92*showBook);
    props.book.visible = Boolean(palm) && showBook > .015;
  }
  return { update, dispose: props.dispose };
}
