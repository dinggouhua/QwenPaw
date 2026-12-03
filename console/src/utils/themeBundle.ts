import JSZip from "jszip";
import type { ThemeConfig } from "@/api/modules/theme";

/** Bundle format version written into theme.json. */
export const THEME_BUNDLE_SCHEMA = "qwenpaw.theme/1";

const MAX_ZIP_BYTES = 2 * 1024 * 1024;
const MAX_JSON_BYTES = 64 * 1024;
const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const RADIUS = /^\d{1,3}px$/;

export interface ThemeBundleFile {
  schema: string;
  name?: string;
  exportedAt: string;
  theme: ThemeConfig;
}

export type ThemeBundleErrorCode =
  | "too-large"
  | "bad-zip"
  | "missing-manifest"
  | "bad-schema"
  | "bad-value";

export class ThemeBundleError extends Error {
  readonly code: ThemeBundleErrorCode;

  constructor(code: ThemeBundleErrorCode, message: string) {
    super(message);
    this.name = "ThemeBundleError";
    this.code = code;
  }
}

function pickColor(value: unknown, field: string): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || !HEX_COLOR.test(value.trim())) {
    throw new ThemeBundleError("bad-value", `${field} must be a hex colour`);
  }
  return value.trim();
}

/**
 * Whitelist the known theme fields. Unknown keys are dropped rather than
 * written through, so an imported bundle can never smuggle arbitrary config
 * (or CSS) into the app.
 */
export function normalizeThemeConfig(input: unknown): ThemeConfig {
  if (!input || typeof input !== "object") {
    throw new ThemeBundleError("bad-value", "theme must be an object");
  }
  const raw = input as Record<string, unknown>;
  const theme: ThemeConfig = {};
  const accent = pickColor(raw.accent, "accent");
  const accentHover = pickColor(raw.accent_hover, "accent_hover");
  const accentBg = pickColor(raw.accent_bg, "accent_bg");
  if (accent) theme.accent = accent;
  if (accentHover) theme.accent_hover = accentHover;
  if (accentBg) theme.accent_bg = accentBg;
  if (raw.radius !== undefined && raw.radius !== null && raw.radius !== "") {
    if (typeof raw.radius !== "string" || !RADIUS.test(raw.radius)) {
      throw new ThemeBundleError("bad-value", "radius must look like 10px");
    }
    theme.radius = raw.radius;
  }
  if (raw.dark !== undefined) {
    if (!raw.dark || typeof raw.dark !== "object") {
      throw new ThemeBundleError("bad-value", "dark must be an object");
    }
    const darkRaw = raw.dark as Record<string, unknown>;
    const dark: NonNullable<ThemeConfig["dark"]> = {};
    const darkAccent = pickColor(darkRaw.accent, "dark.accent");
    const darkAccentBg = pickColor(darkRaw.accent_bg, "dark.accent_bg");
    const darkSurface = pickColor(darkRaw.surface, "dark.surface");
    if (darkAccent) dark.accent = darkAccent;
    if (darkAccentBg) dark.accent_bg = darkAccentBg;
    if (darkSurface) dark.surface = darkSurface;
    theme.dark = dark;
  }
  return theme;
}

/** Build a .zip containing theme.json (and a short README). */
export async function buildThemeBundle(
  theme: ThemeConfig,
  name?: string,
): Promise<Blob> {
  const manifest: ThemeBundleFile = {
    schema: THEME_BUNDLE_SCHEMA,
    name,
    exportedAt: new Date().toISOString(),
    theme: normalizeThemeConfig(theme),
  };
  const zip = new JSZip();
  zip.file("theme.json", JSON.stringify(manifest, null, 2));
  zip.file(
    "README.md",
    "# QwenPaw theme bundle\n\nImport this file from Settings > General > Theme.\n",
  );
  return zip.generateAsync({ type: "blob", compression: "DEFLATE" });
}

/** Read and validate a theme bundle. Never executes bundle contents. */
export async function parseThemeBundle(
  file: File,
): Promise<{ name?: string; theme: ThemeConfig }> {
  if (file.size > MAX_ZIP_BYTES) {
    throw new ThemeBundleError("too-large", "bundle is larger than 2 MB");
  }
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(file);
  } catch {
    throw new ThemeBundleError("bad-zip", "not a valid zip archive");
  }
  const entry = zip.file("theme.json");
  if (!entry) {
    throw new ThemeBundleError("missing-manifest", "theme.json is missing");
  }
  const text = await entry.async("string");
  if (text.length > MAX_JSON_BYTES) {
    throw new ThemeBundleError("too-large", "theme.json is larger than 64 KB");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ThemeBundleError("bad-schema", "theme.json is not valid JSON");
  }
  const manifest = parsed as Partial<ThemeBundleFile>;
  if (manifest.schema !== THEME_BUNDLE_SCHEMA) {
    throw new ThemeBundleError(
      "bad-schema",
      `unsupported schema: ${String(manifest.schema)}`,
    );
  }
  return {
    name: typeof manifest.name === "string" ? manifest.name.slice(0, 80) : undefined,
    theme: normalizeThemeConfig(manifest.theme),
  };
}
