const DEFAULT_SITE_URL = "https://karachi-bouquet-store.vercel.app";
const DEFAULT_WHATSAPP = "923161013991";

const envSiteUrl =
  (typeof process !== "undefined" && process.env?.VITE_SITE_URL) ||
  import.meta.env?.VITE_SITE_URL ||
  DEFAULT_SITE_URL;

const envWhatsApp =
  (typeof process !== "undefined" && process.env?.VITE_WHATSAPP_NUMBER) ||
  import.meta.env?.VITE_WHATSAPP_NUMBER ||
  "";

export const normalizeSiteUrl = (value = DEFAULT_SITE_URL) =>
  String(value).trim().replace(/\/+$/, "");

export const SITE_CONFIG = Object.freeze({
  name: "Karachi Bouquet",
  url: normalizeSiteUrl(envSiteUrl),
  locale: "en_PK",
  language: "en-PK",
  currency: "PKR",
  phone: `+${String(envWhatsApp || DEFAULT_WHATSAPP).replace(/\D/g, "")}`,
  whatsapp: String(envWhatsApp || DEFAULT_WHATSAPP).replace(/\D/g, ""),
  socials: Object.freeze({
    facebook: "https://www.facebook.com/karachibouquet",
    instagram: "https://www.instagram.com/karachibouquet",
    youtube: "",
    tiktok: "",
  }),
  defaultImage: "/images/hero-karachi-bouquet.jpg",
});

export const PAGE_SEO = Object.freeze({
  index: {
    path: "/",
    title: "Karachi Bouquet | Money, Chocolate & Snack Bouquets in Karachi",
    description:
      "Luxury handcrafted PKR Money Bouquets, Ferrero Rocher Chocolate Bouquets, Snack Bouquets, and custom occasion gifts with same-day delivery across Karachi.",
    type: "website",
    schemaType: "WebSite",
  },
  categories: {
    path: "/categories",
    title: "Bouquet Categories | Money, Chocolate, Snack & Custom Gifts | Karachi Bouquet",
    description:
      "Browse all Karachi Bouquet gifting categories: PKR Money Bouquets, Chocolate Bouquets, Snack Bouquets, and bespoke occasion gift hampers.",
    type: "website",
    schemaType: "CollectionPage",
  },
  category: {
    path: "/category",
    title: "Shop by Category | Karachi Bouquet",
    description:
      "Filter Karachi Bouquet arrangements by PKR denomination, price range, and bouquet style with instant WhatsApp ordering.",
    robots: "noindex, follow",
    type: "website",
    schemaType: "CollectionPage",
  },
  products: {
    path: "/products",
    title: "All Bouquets & Custom Gifts | Karachi Bouquet",
    description:
      "Explore our complete catalog of PKR money bouquets, Ferrero Rocher chocolate bouquets, gourmet snack bouquets, and luxury gift boxes in Karachi.",
    type: "website",
    schemaType: "CollectionPage",
  },
  product: {
    path: "/product",
    title: "Custom Bouquet Order | Karachi Bouquet",
    description:
      "Customize your PKR note denomination, chocolate count, gift card message, and Karachi delivery area, then order directly on WhatsApp.",
    robots: "noindex, follow",
    type: "product",
    schemaType: "WebPage",
  },
  blog: {
    path: "/blog",
    title: "Gifting Journal & Guides | Karachi Bouquet",
    description:
      "Ideas and guides for PKR money bouquets, chocolate arrangements, Eid hampers, and luxury gifting in Karachi.",
    type: "website",
    schemaType: "CollectionPage",
  },
  "blog-detail": {
    path: "/blog-detail",
    title: "Gifting Journal Article | Karachi Bouquet",
    description: "Read gifting guides and celebration tips from Karachi Bouquet.",
    robots: "noindex, follow",
    type: "article",
    schemaType: "WebPage",
  },
  about: {
    path: "/about",
    title: "About Karachi Bouquet | Handcrafted Gifting Studio in Karachi",
    description:
      "Meet Karachi Bouquet—Karachi's premier gifting atelier specializing in crisp PKR money bouquets, luxury chocolate bouquets, snack bouquets, and custom hampers.",
    type: "website",
    schemaType: "AboutPage",
  },
  contact: {
    path: "/contact",
    title: "Contact & Custom Orders | Karachi Bouquet",
    description:
      "Contact Karachi Bouquet on WhatsApp for same-day Karachi delivery, corporate gifting, custom PKR denominations, and wedding bulk orders.",
    type: "website",
    schemaType: "ContactPage",
  },
  payment: {
    path: "/payment",
    title: "Payment Methods (PKR) | Karachi Bouquet",
    description:
      "View Karachi Bouquet payment options including Cash on Delivery in Karachi, Meezan/HBL Bank Transfer (IBFT), JazzCash, EasyPaisa, and SadaPay.",
    type: "website",
    schemaType: "WebPage",
  },
  "return-policy": {
    path: "/return-policy",
    title: "Order & Replacement Policy | Karachi Bouquet",
    description:
      "Read Karachi Bouquet's freshness guarantee, money bouquet handling policy, cancellation window, and replacement terms.",
    type: "website",
    schemaType: "WebPage",
  },
  "privacy-policy": {
    path: "/privacy-policy",
    title: "Privacy Policy | Karachi Bouquet",
    description:
      "Learn how Karachi Bouquet protects customer and recipient information shared through our website and WhatsApp orders.",
    type: "website",
    schemaType: "WebPage",
  },
  terms: {
    path: "/terms",
    title: "Terms & Conditions | Karachi Bouquet",
    description:
      "Read the terms governing Karachi Bouquet orders, PKR currency bouquet sourcing, Karachi delivery slots, and payments.",
    type: "website",
    schemaType: "WebPage",
  },
  "shipping-policy": {
    path: "/shipping-policy",
    title: "Karachi Delivery Policy | Karachi Bouquet",
    description:
      "Review Karachi Bouquet same-day delivery zones, express charges, and scheduled delivery windows across Karachi.",
    type: "website",
    schemaType: "WebPage",
  },
  auth: {
    path: "/auth",
    title: "Sign In or Create Account | Karachi Bouquet",
    description: "Access your Karachi Bouquet customer or admin account.",
    robots: "noindex, nofollow",
    type: "website",
    schemaType: "WebPage",
  },
  profile: {
    path: "/profile",
    title: "My Account | Karachi Bouquet",
    description: "Manage your Karachi Bouquet profile, saved bouquets, and order history.",
    robots: "noindex, nofollow",
    type: "website",
    schemaType: "ProfilePage",
  },
  admin: {
    path: "/admin",
    title: "Karachi Bouquet Admin",
    description: "Karachi Bouquet store administration portal.",
    robots: "noindex, nofollow, noarchive",
    type: "website",
    schemaType: "WebPage",
  },
  "404": {
    path: "/404",
    title: "Page Not Found | Karachi Bouquet",
    description: "The requested Karachi Bouquet page could not be found.",
    robots: "noindex, follow",
    type: "website",
    schemaType: "WebPage",
  },
});

export const absoluteUrl = (path = "/", siteUrl = SITE_CONFIG.url) =>
  new URL(path, `${normalizeSiteUrl(siteUrl)}/`).href;

const escapeAttribute = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

export function seoHeadMarkup(page, siteUrl = SITE_CONFIG.url) {
  const canonical = absoluteUrl(page.path, siteUrl);
  const rawImage = page.image || SITE_CONFIG.defaultImage;
  const image = /^https?:\/\//i.test(rawImage)
    ? rawImage
    : absoluteUrl(rawImage, siteUrl);
  const robots = page.robots || "index, follow, max-image-preview:large";
  const schema =
    page.schema ||
    {
      "@context": "https://schema.org",
      "@type": page.schemaType || "WebPage",
      name: page.title,
      description: page.description,
      url: canonical,
      isPartOf: {
        "@type": "WebSite",
        name: SITE_CONFIG.name,
        url: normalizeSiteUrl(siteUrl),
      },
    };

  return [
    `<title>${escapeAttribute(page.title)}</title>`,
    `<meta name="description" content="${escapeAttribute(page.description)}">`,
    `<meta name="robots" content="${escapeAttribute(robots)}">`,
    `<link rel="canonical" href="${escapeAttribute(canonical)}">`,
    `<meta property="og:type" content="${escapeAttribute(page.type || "website")}">`,
    `<meta property="og:site_name" content="${SITE_CONFIG.name}">`,
    `<meta property="og:locale" content="${SITE_CONFIG.locale}">`,
    `<meta property="og:title" content="${escapeAttribute(page.title)}">`,
    `<meta property="og:description" content="${escapeAttribute(page.description)}">`,
    `<meta property="og:url" content="${escapeAttribute(canonical)}">`,
    `<meta property="og:image" content="${escapeAttribute(image)}">`,
    `<meta property="og:image:alt" content="${escapeAttribute(page.imageAlt || page.title)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escapeAttribute(page.title)}">`,
    `<meta name="twitter:description" content="${escapeAttribute(page.description)}">`,
    `<meta name="twitter:image" content="${escapeAttribute(image)}">`,
    `<meta name="theme-color" content="#0F3D2E">`,
    `<link rel="preconnect" href="https://fonts.googleapis.com">`,
    `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`,
    `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Roboto:wght@400;500;700&display=swap">`,
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`,
    `<script type="application/ld+json" data-seo-schema>${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>`,
  ].join("\n    ");
}

export function replaceSeoHead(html, page, siteUrl = SITE_CONFIG.url) {
  let output = html
    .replace(/<title>[\s\S]*?<\/title>/gi, "")
    .replace(
      /<meta\s+[^>]*(?:name=["'](?:description|robots|theme-color|twitter:[^"']+)["']|property=["']og:[^"']+["'])[^>]*>\s*/gi,
      "",
    )
    .replace(/<link\s+[^>]*rel=["'](?:canonical|icon|preconnect)["'][^>]*>\s*/gi, "")
    .replace(/<link\s+[^>]*href=["']https:\/\/fonts\.googleapis\.com[^"']*["'][^>]*>\s*/gi, "")
    .replace(/<script\s+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, "");
  output = output.replace(
    /<html\s+lang=["'][^"']+["']/i,
    `<html lang="${SITE_CONFIG.language}"`,
  );
  return output.replace("</head>", `    ${seoHeadMarkup(page, siteUrl)}\n  </head>`);
}

export function cleanInternalLinks(html) {
  const replacements = {
    "index.html": "/",
    "categories.html": "/categories",
    "category.html": "/category",
    "products.html": "/products",
    "product.html": "/product",
    "blog.html": "/blog",
    "blog-detail.html": "/blog-detail",
    "about.html": "/about",
    "contact.html": "/contact",
    "payment.html": "/payment",
    "return-policy.html": "/return-policy",
    "privacy-policy.html": "/privacy-policy",
    "terms.html": "/terms",
    "shipping-policy.html": "/shipping-policy",
    "auth.html": "/auth",
    "profile.html": "/profile",
    "admin.html": "/admin",
  };
  return Object.entries(replacements).reduce(
    (output, [from, to]) => output.replaceAll(`href="${from}`, `href="${to}`),
    html,
  );
}
