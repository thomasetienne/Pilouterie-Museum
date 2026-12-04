import { i as useFrame, s as useThree } from "../vendor/react/react-three-fiber-webgpu.js";
import { d as toModule, s as requireReact } from "../vendor/react/react-runtime.js";
import { jt as Euler, no as Vector3 } from "../vendor/three/core.js";
import { isTextEntry, onFocusChange } from "./rider-input.js";
import { setSlowMotion } from "./simulation-clock.js";

const { useEffect, useRef } = toModule(requireReact());
const moveSpeed = 12;
const boostMultiplier = 4;
const pointerSensitivity = 0.0035;
const movement = new Vector3();
const forward = new Vector3();
const right = new Vector3();
const orientation = new Euler(0, 0, 0, "YXZ");

export function FlyCam({ enabled }) {
  const camera = useThree(state => state.camera);
  const renderer = useThree(state => state.renderer);
  const pressed = useRef(new Set());
  const view = useRef({ yaw: 0, pitch: 0, dragging: false });
  const lastFrame = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    const keys = pressed.current;
    const pointer = view.current;
    const canvas = renderer.domElement;
    orientation.setFromQuaternion(camera.quaternion);
    pointer.yaw = orientation.y;
    pointer.pitch = orientation.x;
    window.dispatchEvent(new Event("blur"));

    function handleKey(event) {
      const down = event.type === "keydown";
      if (!down) keys.delete(event.code);
      if (isTextEntry(event.target) || event.code === "KeyF") return;
      if (down) keys.add(event.code);
      if (event.code === "ShiftLeft" || event.code === "ShiftRight") setSlowMotion(down);
      event.stopImmediatePropagation();
      if (event.code === "Space") event.preventDefault();
    }

    const detachFocus = onFocusChange(() => {
      keys.clear();
      setSlowMotion(false);
      pointer.dragging = false;
    });
    function startDrag(event) {
      if (event.button !== 0) return;
      pointer.dragging = true;
      canvas.setPointerCapture(event.pointerId);
    }
    function stopDrag() {
      pointer.dragging = false;
    }
    function lookAround(event) {
      if (!pointer.dragging) return;
      pointer.yaw -= event.movementX * pointerSensitivity;
      const limit = Math.PI / 2 - 0.01;
      pointer.pitch = Math.max(-limit, Math.min(limit, pointer.pitch - event.movementY * pointerSensitivity));
    }
    window.addEventListener("keydown", handleKey, true);
    window.addEventListener("keyup", handleKey, true);
    canvas.addEventListener("pointerdown", startDrag);
    canvas.addEventListener("pointerup", stopDrag);
    canvas.addEventListener("pointermove", lookAround);
    return () => {
      setSlowMotion(false);
      window.removeEventListener("keydown", handleKey, true);
      window.removeEventListener("keyup", handleKey, true);
      canvas.removeEventListener("pointerdown", startDrag);
      canvas.removeEventListener("pointerup", stopDrag);
      canvas.removeEventListener("pointermove", lookAround);
      detachFocus();
      keys.clear();
    };
  }, [enabled, camera, renderer]);

  useFrame(() => {
    const now = performance.now();
    const delta = Math.min((now - lastFrame.current) / 1000, 0.1);
    lastFrame.current = now;
    if (!enabled) return;
    const keys = pressed.current;
    orientation.set(view.current.pitch, view.current.yaw, 0, "YXZ");
    camera.quaternion.setFromEuler(orientation);
    forward.set(0, 0, -1).applyQuaternion(camera.quaternion);
    right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    movement.set(0, 0, 0);
    if (keys.has("KeyW") || keys.has("ArrowUp")) movement.add(forward);
    if (keys.has("KeyS") || keys.has("ArrowDown")) movement.sub(forward);
    if (keys.has("KeyD") || keys.has("ArrowRight")) movement.add(right);
    if (keys.has("KeyA") || keys.has("ArrowLeft")) movement.sub(right);
    if (keys.has("Space")) movement.y++;
    if (keys.has("KeyC")) movement.y--;
    if (!movement.lengthSq()) return;
    const boost = keys.has("ShiftLeft") || keys.has("ShiftRight") ? boostMultiplier : 1;
    camera.position.add(movement.normalize().multiplyScalar(moveSpeed * boost * delta));
  });
  return null;
}
