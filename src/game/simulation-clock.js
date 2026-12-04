const BLEND_SECONDS = 0.3;
const SLOW_MOTION_SCALE = 0.25;
let slowMotion = false;
let baseSpeed = 1;
let timedEffect;
let blend = { from: 1, to: 1, startedAt: 0 };
let currentScale = 1;

function speedAt(now) {
  const progress = Math.max(0, (now - blend.startedAt) / (BLEND_SECONDS * 1000));
  if (progress >= 1) return blend.to;
  const eased = progress * progress * (3 - 2 * progress);
  return blend.from + (blend.to - blend.from) * eased;
}

function refreshTarget(now) {
  if (timedEffect && now >= timedEffect.until) timedEffect = undefined;
  const target = Math.min(baseSpeed, timedEffect?.when() ? timedEffect.speed : 1);
  if (target !== blend.to) blend = { from: speedAt(now), to: target, startedAt: now };
}

export function setBaseSpeed(speed) {
  baseSpeed = speed;
  refreshTarget(performance.now());
}

export function applyTimedSpeed(speed, durationSeconds, when) {
  const now = performance.now();
  const effect = { speed, until: now + (durationSeconds - BLEND_SECONDS) * 1000, when };
  timedEffect = effect;
  refreshTarget(now);
  return () => {
    if (timedEffect === effect) {
      timedEffect = undefined;
      refreshTarget(performance.now());
    }
  };
}

export function remainingEffectSeconds(now = performance.now()) {
  return timedEffect ? Math.max(0, (timedEffect.until - now) / 1000) : 0;
}

export function setSlowMotion(enabled) {
  slowMotion = enabled;
}

export function updateTimeScale(now = performance.now()) {
  refreshTarget(now);
  currentScale = speedAt(now) * (slowMotion ? SLOW_MOTION_SCALE : 1);
  return currentScale;
}

export function unscaleDelta(delta) {
  return delta / Math.max(currentScale, 0.001);
}
