import "./supabase-client.js";
import "./admin-integrations.css";
import "./admin-themes.css";
import { STORAGE_KEYS } from "./store-config.js";

const db = window.KarachiBouquetDB;
const isLocalPreview = ["localhost", "127.0.0.1", "::1"].includes(
  location.hostname,
);

let session = null;
if (db.configured) {
  const authSession = await db.session();
  if (authSession) {
    try {
      const profile = await db.profile();
      if (
        profile?.approval === "approved" &&
        [
          "content_editor",
          "product_manager",
          "order_manager",
          "seo_manager",
          "admin",
          "super_admin",
        ].includes(profile.role)
      ) {
        session = {
          userId: profile.id,
          role: profile.role,
          name: profile.full_name,
          email: authSession.user.email,
        };
      }
    } catch {}
  }
} else if (isLocalPreview) {
  try {
    session = JSON.parse(localStorage.getItem(STORAGE_KEYS.session));
  } catch {}
}

if (!session) {
  location.replace("/auth?next=admin");
  throw new Error("Admin authentication required");
}

window.KARACHI_BOUQUET_SESSION = session;

await import("./admin-safe-delete.js");
await import("./admin-blog-editor.js");
await import("./admin-categories.js");
await import("./admin-image-studio.js");
await import("./admin-blog-cover.js");
await import("./admin.js");
await import("./admin-pages.js");
await import("./admin-content.js");
await import("./admin-pro.js");
await import("./admin-integrations.js");
