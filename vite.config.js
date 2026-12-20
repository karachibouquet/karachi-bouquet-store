import { existsSync, readFileSync } from "node:fs";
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
const validCategorySlugs = new Set([
  "money-bouquets",
  "chocolate-bouquets",
  "snack-bouquets",
  "custom-gifts",
]);

const pageKeyFromPath = (path = "") => {
  const filename = path.split("/").filter(Boolean).at(-1) || "index.html";
  return filename.replace(/\.html$/i, "") || "index";
};

function handleLegacyRedirects(pathname, res) {
  const lower = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  const directRedirects = {
    "/categories": "/product",
    "/categories.html": "/product",
    "/category": "/product",
    "/category.html": "/product",
    "/all-bouquets": "/product",
    "/all-bouquets.html": "/product",
    "/products": "/product",
    "/products.html": "/product",
    "/journal": "/blog",
    "/journal.html": "/blog",
    "/product/currency-bouquet/50-rupees-bouquet":
      "/product/money-bouquets/classic-eidi-graduation-money-bouquet",
  };
  if (directRedirects[lower]) {
    res.statusCode = 301;
    res.setHeader("Location", directRedirects[lower]);
    res.end();
    return true;
  }
  if (lower.startsWith("/category/")) {
    res.statusCode = 301;
    res.setHeader("Location", `/product/${pathname.slice("/category/".length)}`);
    res.end();
    return true;
  }
  if (lower.startsWith("/journal/")) {
    res.statusCode = 301;
    res.setHeader("Location", `/blog/${pathname.slice("/journal/".length)}`);
    res.end();
    return true;
  }
  return false;
}

function rewriteDevRoute(req, res, next) {
  const rawUrl = req.url || "/";
  const [pathname, query = ""] = rawUrl.split("?");
  if (handleLegacyRedirects(pathname, res)) return;
  if (
    pathname === "/" ||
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
    if (parts.length === 1) {
      req.url = `/product.html${suffix}`;
      return next();
    }
    if (parts.length === 2 && validCategorySlugs.has(parts[1].toLowerCase())) {
      req.url = `/product.html${suffix}`;
      return next();
    }
    if (parts.length === 3 && validCategorySlugs.has(parts[1].toLowerCase())) {
      req.url = `/product-detail.html${suffix}`;
      return next();
    }
    res.statusCode = 404;
    req.url = "/404.html";
    return next();
  }
  if (parts[0] === "blog" && parts.length === 2) {
    req.url = `/blog-detail.html${suffix}`;
    return next();
  }
  if (parts.length === 1 && cleanPageSet.has(parts[0])) {
    req.url = `/${parts[0]}.html${suffix}`;
    return next();
  }
  res.statusCode = 404;
  req.url = "/404.html";
  return next();
}

function rewritePreviewRoute(req, res, next) {
  const rawUrl = req.url || "/";
  const [pathname, query = ""] = rawUrl.split("?");
  if (handleLegacyRedirects(pathname, res)) return;
  if (
    pathname === "/" ||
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
  if (parts[0] === "product" && parts.length === 3 && validCategorySlugs.has(parts[1].toLowerCase())) {
    req.url = `/product-detail.html${suffix}`;
    return next();
  }
  if (parts[0] === "product" && parts.length === 2 && validCategorySlugs.has(parts[1].toLowerCase())) {
    req.url = `/product.html${suffix}`;
    return next();
  }
  if (parts[0] === "blog" && parts.length === 2) {
    req.url = `/blog-detail.html${suffix}`;
    return next();
  }
  const notFoundPath = resolve(import.meta.dirname, "dist", "404.html");
  if (existsSync(notFoundPath)) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(readFileSync(notFoundPath, "utf8"));
    return;
  }
  next();
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const siteUrl = normalizeSiteUrl(
    env.VITE_SITE_URL ||
      process.env.VITE_SITE_URL ||
      "https://karachibouquet.com",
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
