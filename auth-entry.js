import "./supabase-client.js";
import "./floating-actions.js";
import { STORAGE_KEYS } from "./store-config.js";
import { applyStoreTheme } from "./theme-config.js";

try {
  const settings = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.settings) || "{}",
  );
  applyStoreTheme(settings.theme || "karachi-emerald", settings.primaryColor);
} catch {
  applyStoreTheme("karachi-emerald");
}

await import("./auth.js");
