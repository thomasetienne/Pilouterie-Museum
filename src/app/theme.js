import { d as toModule, s as requireReact } from "../vendor/react/react-runtime.js";

const { useSyncExternalStore } = toModule(requireReact());
const storageKey = "pilouterie.theme";
const listeners = new Set();

function readTheme() {
  try {
    return localStorage.getItem(storageKey) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export const themeState = { current: readTheme() };

function syncThemeAttribute() {
  if (typeof document !== "undefined") document.documentElement.dataset.theme = themeState.current;
}
syncThemeAttribute();

export function setTheme(theme, persist = true) {
  if (theme === themeState.current) return;
  themeState.current = theme;
  if (persist) {
    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      // The selected theme remains active for this session.
    }
  }
  syncThemeAttribute();
  listeners.forEach(notify => notify());
}

function subscribe(notify) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export function useTheme() {
  return useSyncExternalStore(subscribe, () => themeState.current);
}
