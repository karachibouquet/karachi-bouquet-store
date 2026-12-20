import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS, categorySlugFromName } from "../catalog.js";
import { DEFAULT_BLOGS } from "../blog-catalog.js";
import {
  PAGE_SEO,
  SITE_CONFIG,
  absoluteUrl,
  cleanInternalLinks,
  normalizeSiteUrl,
  replaceSeoHead,
} from "../seo.config.js";

const outputDirectory = join(import.meta.dirname, "..", "dist");
const siteUrl = normalizeSiteUrl(
  process.env.VITE_SITE_URL || SITE_CONFIG.url,
);
const buildDate = new Date().toISOString().slice(0, 10);

const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const escapeXml = escapeHtml;

const toAbsoluteImage = (image = SITE_CONFIG.defaultImage) =>
  /^https?:\/\//i.test(image) ? image : absoluteUrl(image, siteUrl);

const merchantReturnPolicy = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "PK",
  returnPolicyCategory:
    "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 1,
  returnMethod: "https://schema.org/ReturnByMail",
  returnFees: "https://schema.org/FreeReturn",
  merchantReturnLink: absoluteUrl("/return-policy", siteUrl),
};

const HOME_FAQS = [
  {
    question: "Are the currency notes inside Money Bouquets damaged or glued?",
    answer:
      "Never. We fold crisp Pakistani Rupee notes carefully inside clear protective floral sleeves without applying tape or glue directly to the banknotes, so 100% of the currency remains clean and spendable.",
  },
  {
    question: "Do you offer same-day delivery across Karachi?",
    answer:
      "Yes! Orders confirmed before 6:00 PM PKT qualify for same-day delivery across DHA, Clifton, PECHS, Bahadurabad, Gulshan-e-Iqbal, Gulistan-e-Johar, North Nazimabad, Karsaz, and Malir Cantt.",
  },
  {
    question: "How does payment work for PKR Money Bouquets?",
    answer:
      "For chocolate and snack bouquets up to PKR 15,000, Cash on Delivery is available across Karachi. For Money Bouquets, the cash amount inside the bouquet is transferred in advance via Bank Transfer (IBFT), JazzCash, EasyPaisa, or SadaPay so we can source fresh notes.",
  },
];

const homepageSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["LocalBusiness", "Florist"],
      "@id": `${siteUrl}/#localbusiness`,
      name: SITE_CONFIG.name,
      description:
        "Handcrafted PKR Money Bouquets, Ferrero Rocher Chocolate Bouquets, Gourmet Snack Bouquets, and bespoke celebration hampers with same-day delivery across Karachi.",
      url: siteUrl,
      image: toAbsoluteImage(SITE_CONFIG.defaultImage),
      telephone: SITE_CONFIG.phone,
      priceRange: "PKR 3,800 - PKR 50,000+",
      currenciesAccepted: "PKR",
      paymentAccepted: "Cash on Delivery, Bank Transfer (IBFT), JazzCash, EasyPaisa, SadaPay",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Karachi",
        addressRegion: "Sindh",
        addressCountry: "PK",
      },
      areaServed: {
        "@type": "City",
        name: "Karachi",
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ],
          opens: "10:00",
          closes: "23:00",
        },
      ],
      sameAs: Object.values(SITE_CONFIG.socials).filter(Boolean),
      contactPoint: {
        "@type": "ContactPoint",
        telephone: SITE_CONFIG.phone,
        contactType: "customer service",
        areaServed: "PK",
        availableLanguage: ["en", "ur"],
      },
      hasMerchantReturnPolicy: merchantReturnPolicy,
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: SITE_CONFIG.name,
      url: siteUrl,
      inLanguage: SITE_CONFIG.language,
      publisher: { "@id": `${siteUrl}/#localbusiness` },
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/product?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${siteUrl}/#faqs`,
      mainEntity: HOME_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ],
};

async function improveHomepageSchema() {
  const filename = join(outputDirectory, "index.html");
  const html = await readFile(filename, "utf8");
  await writeFile(
    filename,
    cleanInternalLinks(
      replaceSeoHead(
        html,
        { ...PAGE_SEO.index, schema: homepageSchema },
        siteUrl,
      ),
    ),
  );
}

async function generateProductCategoryPages() {
  const template = await readFile(join(outputDirectory, "product.html"), "utf8");
  const directory = join(outputDirectory, "product");
  await mkdir(directory, { recursive: true });

  for (const category of DEFAULT_CATEGORIES.filter((item) => item.enabled)) {
    const path = `/product/${category.slug}`;
    const canonical = absoluteUrl(path, siteUrl);
    const schema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": `${canonical}#collection`,
          name: `${category.name} | ${SITE_CONFIG.name}`,
          description: category.description,
          url: canonical,
          image: toAbsoluteImage(category.image),
          isPartOf: { "@id": `${siteUrl}/#website` },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            {
              "@type": "ListItem",
              position: 2,
              name: "Product",
              item: absoluteUrl("/product", siteUrl),
            },
            { "@type": "ListItem", position: 3, name: category.name },
          ],
        },
      ],
    };
    const page = {
      path,
      title: `${category.name} in Karachi | ${SITE_CONFIG.name}`,
      description: category.description,
      image: category.image,
      imageAlt: `${category.name} by ${SITE_CONFIG.name}`,
      type: "website",
      schema,
    };
    let html = replaceSeoHead(template, page, siteUrl)
      .replace(
        /<h1[^>]*data-catalog-title[^>]*>[\s\S]*?<\/h1>/i,
        `<h1 data-catalog-title>${escapeHtml(category.name)}</h1>`,
      )
      .replace(
        /<p[^>]*data-catalog-description[^>]*>[\s\S]*?<\/p>/i,
        `<p data-catalog-description>${escapeHtml(category.description)}</p>`,
      );
    html = cleanInternalLinks(html);
    await writeFile(join(directory, `${category.slug}.html`), html);
  }
}

async function generateProductPages() {
  const template = await readFile(
    join(outputDirectory, "product-detail.html"),
    "utf8",
  );

  for (const product of DEFAULT_PRODUCTS.filter(
    (item) => item.enabled && item.seoIndex,
  )) {
    const catSlug =
      product.categorySlug || categorySlugFromName(product.category);
    const directory = join(outputDirectory, "product", catSlug);
    await mkdir(directory, { recursive: true });

    const path = `/product/${catSlug}/${product.slug}`;
    const canonical = absoluteUrl(path, siteUrl);
    const availability =
      Number(product.stock) > 0
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock";
    const schema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Product",
          "@id": `${canonical}#product`,
          name: product.name,
          description: product.metaDescription || product.name,
          image: [toAbsoluteImage(product.image)],
          sku: product.sku,
          category: product.category,
          brand: {
            "@type": "Brand",
            name: SITE_CONFIG.name,
          },
          offers: {
            "@type": "Offer",
            url: canonical,
            priceCurrency: SITE_CONFIG.currency,
            price: Number(product.price),
            availability,
            itemCondition: "https://schema.org/NewCondition",
            seller: {
              "@type": "LocalBusiness",
              "@id": `${siteUrl}/#localbusiness`,
              name: SITE_CONFIG.name,
              url: siteUrl,
            },
            hasMerchantReturnPolicy: merchantReturnPolicy,
          },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            {
              "@type": "ListItem",
              position: 2,
              name: "Product",
              item: absoluteUrl("/product", siteUrl),
            },
            {
              "@type": "ListItem",
              position: 3,
              name: product.category,
              item: absoluteUrl(`/product/${catSlug}`, siteUrl),
            },
            { "@type": "ListItem", position: 4, name: product.name },
          ],
        },
      ],
    };
    const page = {
      path,
      title: product.seoTitle || `${product.name} | ${SITE_CONFIG.name}`,
      description: product.metaDescription || product.name,
      image: product.image,
      imageAlt: product.imageAlt || product.name,
      type: "product",
      schema,
    };
    let html = replaceSeoHead(template, page, siteUrl)
      .replaceAll(
        "Royal Emerald Money &amp; Red Rose Bouquet",
        escapeHtml(product.name),
      )
      .replaceAll("Royal Emerald Money & Red Rose Bouquet", escapeHtml(product.name))
      .replace(
        /<a[^>]*data-breadcrumb-category[^>]*>[\s\S]*?<\/a>/i,
        `<a href="/product/${escapeHtml(catSlug)}" data-breadcrumb-category>${escapeHtml(product.category)}</a>`,
      )
      .replace(
        /<span[^>]*data-breadcrumb-current[^>]*>[\s\S]*?<\/span>/i,
        `<span data-breadcrumb-current>${escapeHtml(product.name)}</span>`,
      )
      .replace(
        /<img\s+data-gallery-main[^>]*>/i,
        `<img data-gallery-main src="${escapeHtml(product.image)}" alt="${escapeHtml(product.imageAlt || product.name)}" width="1080" height="1080" fetchpriority="high" decoding="async">`,
      )
      .replace(
        /<span class="price">[\s\S]*?<\/span>/i,
        `<span class="price">PKR ${Math.round(Number(product.price)).toLocaleString("en-PK")}</span>`,
      );
    html = cleanInternalLinks(html);
    await writeFile(join(directory, `${product.slug}.html`), html);
  }
}

async function generateBlogPages() {
  const template = await readFile(
    join(outputDirectory, "blog-detail.html"),
    "utf8",
  );
  const directory = join(outputDirectory, "blog");
  await mkdir(directory, { recursive: true });

  for (const article of DEFAULT_BLOGS.filter(
    (item) => item.enabled && item.seoIndex,
  )) {
    const path = `/blog/${article.slug}`;
    const canonical = absoluteUrl(path, siteUrl);
    const schema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BlogPosting",
          "@id": `${canonical}#article`,
          headline: article.title,
          description: article.metaDescription,
          image: [toAbsoluteImage(article.image)],
          datePublished: article.publishDate,
          dateModified: article.publishDate,
          author: { "@type": "Person", name: article.author },
          publisher: {
            "@type": "Organization",
            "@id": `${siteUrl}/#localbusiness`,
            name: SITE_CONFIG.name,
            url: siteUrl,
          },
          mainEntityOfPage: canonical,
          inLanguage: SITE_CONFIG.language,
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            {
              "@type": "ListItem",
              position: 2,
              name: "Blog",
              item: absoluteUrl("/blog", siteUrl),
            },
            { "@type": "ListItem", position: 3, name: article.title },
          ],
        },
      ],
    };
    const page = {
      path,
      title: article.seoTitle || `${article.title} | ${SITE_CONFIG.name}`,
      description: article.metaDescription || article.excerpt,
      image: article.image,
      imageAlt: article.coverAlt || article.title,
      type: "article",
      schema,
    };
    const initials = article.author
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    const formattedDate = new Intl.DateTimeFormat("en-PK", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${article.publishDate}T00:00:00Z`));
    let html = replaceSeoHead(template, page, siteUrl)
      .replace(
        /<span class="eyebrow">[\s\S]*?<\/span>/i,
        `<span class="eyebrow">${escapeHtml(article.category)}</span>`,
      )
      .replace(/<h1>[\s\S]*?<\/h1>/i, `<h1>${escapeHtml(article.title)}</h1>`)
      .replace(
        /<p class="article-intro">[\s\S]*?<\/p>/i,
        `<p class="article-intro">${escapeHtml(article.excerpt)}</p>`,
      )
      .replace(
        /<div class="author-avatar">[\s\S]*?<\/div>/i,
        `<div class="author-avatar">${escapeHtml(initials)}</div>`,
      )
      .replace(
        /<div>\s*<strong>[\s\S]*?<\/strong><span>Karachi Bouquet Editorial<\/span>\s*<\/div>/i,
        `<div><strong>${escapeHtml(article.author)}</strong><span>Karachi Bouquet Editorial</span></div>`,
      )
      .replace(
        /<time\s+datetime="[^"]*">[\s\S]*?<\/time>/i,
        `<time datetime="${escapeHtml(article.publishDate)}"><span class="material-symbols-outlined">calendar_today</span>${escapeHtml(formattedDate)}</time>`,
      )
      .replace(
        /<section class="container article-media">[\s\S]*?<\/section>/i,
        `<section class="container article-media"><img src="${escapeHtml(article.image)}" alt="${escapeHtml(article.coverAlt || article.title)}" width="1200" height="630" fetchpriority="high"></section>`,
      )
      .replace(
        /<article class="article-content">[\s\S]*?<\/article>/i,
        `<article class="article-content">${article.content}</article>`,
      );
    html = cleanInternalLinks(html);
    await writeFile(join(directory, `${article.slug}.html`), html);
  }
}

const buildUrlsetXml = (entries) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map(
      ({ path, lastmod }) =>
        `  <url>\n    <loc>${escapeXml(absoluteUrl(path, siteUrl))}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}\n  </url>`,
    )
    .join("\n")}\n</urlset>\n`;

async function generateCrawlerFiles() {
  const staticPages = Object.values(PAGE_SEO)
    .filter(
      (page) =>
        !page.robots?.includes("noindex") &&
        !["/product-detail", "/blog-detail"].includes(page.path),
    )
    .map((page) => ({ path: page.path, lastmod: buildDate }));

  const productUrls = [
    { path: "/product", lastmod: buildDate },
    ...DEFAULT_CATEGORIES.filter((item) => item.enabled).map((item) => ({
      path: `/product/${item.slug}`,
      lastmod: buildDate,
    })),
    ...DEFAULT_PRODUCTS.filter((item) => item.enabled && item.seoIndex).map(
      (item) => {
        const catSlug = item.categorySlug || categorySlugFromName(item.category);
        return { path: `/product/${catSlug}/${item.slug}`, lastmod: buildDate };
      },
    ),
  ];

  const blogUrls = [
    { path: "/blog", lastmod: buildDate },
    ...DEFAULT_BLOGS.filter((item) => item.enabled && item.seoIndex).map(
      (item) => ({ path: `/blog/${item.slug}`, lastmod: item.publishDate }),
    ),
  ];

  const dedupedAll = [];
  const seen = new Set();
  for (const entry of [...staticPages, ...productUrls, ...blogUrls]) {
    if (seen.has(entry.path)) continue;
    seen.add(entry.path);
    dedupedAll.push(entry);
  }

  const robots = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /auth",
    "Disallow: /profile",
    "",
    "User-agent: OAI-SearchBot",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /auth",
    "Disallow: /profile",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /auth",
    "Disallow: /profile",
    "",
    "User-agent: Google-Extended",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /auth",
    "Disallow: /profile",
    "",
    `Sitemap: ${absoluteUrl("/sitemap.xml", siteUrl)}`,
    `Sitemap: ${absoluteUrl("/sitemap-products.xml", siteUrl)}`,
    `Sitemap: ${absoluteUrl("/sitemap-blog.xml", siteUrl)}`,
    "",
  ].join("\n");

  const syncLlmsFile = async (filename) => {
    const target = join(outputDirectory, filename);
    const content = await readFile(target, "utf8");
    const updated = content.replaceAll("https://karachibouquet.com", siteUrl);
    await writeFile(target, updated);
  };

  await Promise.all([
    writeFile(join(outputDirectory, "sitemap.xml"), buildUrlsetXml(dedupedAll)),
    writeFile(join(outputDirectory, "sitemap-products.xml"), buildUrlsetXml(productUrls)),
    writeFile(join(outputDirectory, "sitemap-blog.xml"), buildUrlsetXml(blogUrls)),
    writeFile(join(outputDirectory, "robots.txt"), robots),
    syncLlmsFile("llms.txt"),
    syncLlmsFile("llms-full.txt"),
  ]);
}

await improveHomepageSchema();
await generateProductCategoryPages();
await generateProductPages();
await generateBlogPages();
await generateCrawlerFiles();

console.log(
  `SEO & AI discovery files generated for ${siteUrl}: ${DEFAULT_CATEGORIES.filter((c) => c.enabled).length} product categories, ${DEFAULT_PRODUCTS.filter((item) => item.enabled && item.seoIndex).length} nested products, ${DEFAULT_BLOGS.filter((item) => item.enabled && item.seoIndex).length} blog articles, 3 sitemaps, robots.txt, llms.txt & llms-full.txt.`,
);
