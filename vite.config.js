import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, loadEnv } from "vite";
import {
  PAGE_SEO,
  cleanInternalLinks,
  normalizeSiteUrl,
  replaceSeoHead,
} from "./seo.config.js";

const pages = [
  "index",
  "product",
  "product-detail",
  "blog",
  "blog-detail",
  "about",
  "contact",
  "payment",
  "return-policy",
  "auth",
  "admin",
  "privacy-policy",
  "terms",
  "shipping-policy",
  "profile",
  "404",
];

const cleanPageSet = new Set(pages);

const pageKeyFromPath = (path = "") => {
  const filename = path.split("/").filter(Boolean).at(-1) || "index.html";
  return filename.replace(/\.html$/i, "") || "index";
};

function rewriteDevRoute(req, _res, next) {
  const rawUrl = req.url || "/";
  const [pathname, query = ""] = rawUrl.split("?");
  if (
    pathname.startsWith("/@") ||
    pathname.startsWith("/node_modules/") ||
    pathname.startsWith("/assets/") ||
    pathname.startsWith("/images/") ||
    /\.[a-z0-9]+$/i.test(pathname)
  ) {
    return next();
  }
  const parts = pathname.split("/").filter(Boolean);
  const suffix = query ? `?${query}` : "";

  if (parts[0] === "product") {
    req.url = parts.length >= 3 ? `/product-detail.html${suffix}` : `/product.html${suffix}`;
    return next();
  }
  if (parts[0] === "blog" && parts.length >= 2) {
    req.url = `/blog-detail.html${suffix}`;
    return next();
  }
  if (parts.length === 1 && cleanPageSet.has(parts[0])) {
    req.url = `/${parts[0]}.html${suffix}`;
    return next();
  }
  next();
}

function rewritePreviewRoute(req, _res, next) {
  const rawUrl = req.url || "/";
  const [pathname, query = ""] = rawUrl.split("?");
  if (
    pathname.startsWith("/assets/") ||
    pathname.startsWith("/images/") ||
    /\.[a-z0-9]+$/i.test(pathname)
  ) {
    return next();
  }
  const parts = pathname.split("/").filter(Boolean);
  const suffix = query ? `?${query}` : "";
  if (!parts.length) return next();

  const distCandidate = resolve(import.meta.dirname, "dist", `${parts.join("/")}.html`);
  if (existsSync(distCandidate)) {
    req.url = `/${parts.join("/")}.html${suffix}`;
    return next();
  }
  if (parts[0] === "product") {
    req.url = parts.length >= 3 ? `/product-detail.html${suffix}` : `/product.html${suffix}`;
    return next();
  }
  if (parts[0] === "blog" && parts.length >= 2) {
    req.url = `/blog-detail.html${suffix}`;
    return next();
  }
  next();
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const siteUrl = normalizeSiteUrl(
    env.VITE_SITE_URL ||
      process.env.VITE_SITE_URL ||
      "https://karachi-bouquet-store.vercel.app",
  );

  return {
    plugins: [
      {
        name: "karachi-bouquet-routes",
        configureServer(server) {
          server.middlewares.use(rewriteDevRoute);
        },
        configurePreviewServer(server) {
          server.middlewares.use(rewritePreviewRoute);
        },
      },
      {
        name: "karachi-bouquet-seo",
        transformIndexHtml: {
          order: "pre",
          handler(html, context) {
            const key = pageKeyFromPath(context.path);
            const page = PAGE_SEO[key];
            return cleanInternalLinks(
              page ? replaceSeoHead(html, page, siteUrl) : html,
            );
          },
        },
      },
    ],
    build: {
      cssCodeSplit: true,
      rollupOptions: {
        input: Object.fromEntries(
          pages.map((page) => [page, resolve(import.meta.dirname, `${page}.html`)]),
        ),
        output: {
          manualChunks(id) {
            if (id.includes("node_modules/@supabase/")) {
              return "vendor-supabase";
            }
          },
        },
      },
    },
    server: { port: 4173, host: "127.0.0.1" },
  };
});
