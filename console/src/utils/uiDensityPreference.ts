export type UiDensity = "compact" | "default" | "comfortable";

const UI_DENSITY_STORAGE_KEY = "qwenpaw_ui_density";
const UI_DENSITY_CHANGE_EVENT = "qwenpaw:ui-density-change";

export const UI_DENSITY_DEFAULT: UiDensity = "default";

export const UI_DENSITY_VALUES: UiDensity[] = ["compact", "default", "comfortable"];

export function normalizeUiDensity(value: unknown): UiDensity {
  return value === "compact" || value === "comfortable" ? value : UI_DENSITY_DEFAULT;
}

/** Read the persisted density, falling back to the default. */
export function getUiDensity(): UiDensity {
  try {
    return normalizeUiDensity(localStorage.getItem(UI_DENSITY_STORAGE_KEY));
  } catch {
    return UI_DENSITY_DEFAULT;
  }
}

/** Persist the density and notify subscribers. Default is stored as absence. */
export function setUiDensity(density: UiDensity): void {
  const next = normalizeUiDensity(density);
  try {
    if (next === UI_DENSITY_DEFAULT) {
      localStorage.removeItem(UI_DENSITY_STORAGE_KEY);
    } else {
      localStorage.setItem(UI_DENSITY_STORAGE_KEY, next);
    }
  } catch {
    // storage unavailable
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(UI_DENSITY_CHANGE_EVENT));
  }
}

export function subscribeUiDensity(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === UI_DENSITY_STORAGE_KEY) {
      onStoreChange();
    }
  };
  window.addEventListener(UI_DENSITY_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(UI_DENSITY_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Reflect density on <html data-ui-density>. CSS reads the attribute to
 * choose row heights; the default value removes the attribute entirely so
 * the base tokens apply.
 */
export function applyUiDensityToRoot(density: UiDensity): void {
  if (typeof document === "undefined") return;
  const next = normalizeUiDensity(density);
  const root = document.documentElement;
  if (next === UI_DENSITY_DEFAULT) {
    delete root.dataset.uiDensity;
  } else {
    root.dataset.uiDensity = next;
  }
}
