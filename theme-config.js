export const STORE_THEMES = Object.freeze([
  {
    id: "karachi-emerald",
    name: "Karachi Emerald & Gold",
    primary: "#0F3D2E",
    bright: "#175641",
    soft: "#EBF3EF",
    secondary: "#B88A44",
    blush: "#C96A7B",
    surface: "#FAF7F2",
    surfaceSoft: "#F3EDE2",
    surfaceMid: "#EAE1D2",
    surfaceHigh: "#DFD3BF",
    text: "#1B2420",
    muted: "#4E5B55",
  },
  {
    id: "royal-gold",
    name: "Antique Gold & Forest",
    primary: "#9A7132",
    bright: "#B88A44",
    soft: "#F7F0E3",
    secondary: "#0F3D2E",
    blush: "#C96A7B",
    surface: "#FAF7F2",
    surfaceSoft: "#F3EDE2",
    surfaceMid: "#EAE1D2",
    surfaceHigh: "#DFD3BF",
    text: "#1B2420",
    muted: "#4E5B55",
  },
  {
    id: "blush-atelier",
    name: "Blush Rose & Emerald",
    primary: "#B25366",
    bright: "#C96A7B",
    soft: "#FAEEF0",
    secondary: "#0F3D2E",
    blush: "#C96A7B",
    surface: "#FAF7F2",
    surfaceSoft: "#F5ECEE",
    surfaceMid: "#ECDEE1",
    surfaceHigh: "#E2CDD2",
    text: "#1B2420",
    muted: "#4E5B55",
  },
  {
    id: "midnight-pine",
    name: "Midnight Pine",
    primary: "#123228",
    bright: "#1E4B3C",
    soft: "#E8F0ED",
    secondary: "#C59B56",
    blush: "#C96A7B",
    surface: "#FAF7F2",
    surfaceSoft: "#F3EDE2",
    surfaceMid: "#EAE1D2",
    surfaceHigh: "#DFD3BF",
    text: "#1B2420",
    muted: "#4E5B55",
  },
  {
    id: "charcoal",
    name: "Warm Charcoal",
    primary: "#273430",
    bright: "#3B4D47",
    soft: "#ECEFED",
    secondary: "#B88A44",
    blush: "#C96A7B",
    surface: "#FAF7F2",
    surfaceSoft: "#F2EFEA",
    surfaceMid: "#E8E3DB",
    surfaceHigh: "#DCD5CA",
    text: "#1B2420",
    muted: "#4E5B55",
  },
]);

const DEFAULT_THEME = STORE_THEMES[0];

const normalizeHex = (value) =>
  /^#[0-9a-f]{6}$/i.test(value || "") ? value.toUpperCase() : null;

const mix = (hex, target, amount) => {
  const source = hex.slice(1).match(/../g).map((part) => parseInt(part, 16));
  const destination = target.slice(1).match(/../g).map((part) => parseInt(part, 16));
  return `#${source
    .map((channel, index) =>
      Math.round(channel + (destination[index] - channel) * amount)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
};

export function getStoreTheme(id, customPrimary) {
  const preset = STORE_THEMES.find((theme) => theme.id === id);
  if (preset) return preset;
  const primary = normalizeHex(customPrimary) || DEFAULT_THEME.primary;
  return {
    ...DEFAULT_THEME,
    id: "custom",
    name: "Custom",
    primary,
    bright: mix(primary, "#FFFFFF", 0.14),
    soft: mix(primary, "#FAF7F2", 0.88),
    secondary: DEFAULT_THEME.secondary,
  };
}

export function applyStoreTheme(id, customPrimary) {
  const theme = getStoreTheme(id || DEFAULT_THEME.id, customPrimary);
  const root = document.documentElement;
  root.style.setProperty("--primary", theme.primary);
  root.style.setProperty("--primary-bright", theme.bright);
  root.style.setProperty("--primary-soft", theme.soft);
  root.style.setProperty("--secondary", theme.secondary);
  root.style.setProperty("--accent", theme.secondary);
  root.style.setProperty("--blush", theme.blush || DEFAULT_THEME.blush);
  root.style.setProperty("--surface", theme.surface || DEFAULT_THEME.surface);
  root.style.setProperty("--surface-soft", theme.surfaceSoft || DEFAULT_THEME.surfaceSoft);
  root.style.setProperty("--surface-mid", theme.surfaceMid || DEFAULT_THEME.surfaceMid);
  root.style.setProperty("--surface-high", theme.surfaceHigh || DEFAULT_THEME.surfaceHigh);
  root.style.setProperty("--text", theme.text || DEFAULT_THEME.text);
  root.style.setProperty("--muted", theme.muted || DEFAULT_THEME.muted);
  root.style.setProperty("--admin-accent", theme.primary);
  root.dataset.storeTheme = theme.id;
  return theme;
}
