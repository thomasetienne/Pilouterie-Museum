export const riderInput = {
  x: 0, y: 0, crouch: false, pressed: false, pushTap: false, lookX: 0, lookY: 0,
};

export function resetRiderInput() {
  riderInput.x = riderInput.y = riderInput.lookX = riderInput.lookY = 0;
  riderInput.crouch = riderInput.pressed = riderInput.pushTap = false;
}

export function isTextEntry(target) {
  return target instanceof HTMLElement && (
    target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement || target.isContentEditable
  );
}

export function onFocusChange(reset) {
  function resetWhenHidden() {
    if (document.visibilityState === "hidden") reset();
  }
  window.addEventListener("blur", reset);
  window.addEventListener("focus", reset);
  window.addEventListener("pagehide", reset);
  document.addEventListener("visibilitychange", resetWhenHidden);
  return () => {
    window.removeEventListener("blur", reset);
    window.removeEventListener("focus", reset);
    window.removeEventListener("pagehide", reset);
    document.removeEventListener("visibilitychange", resetWhenHidden);
  };
}
