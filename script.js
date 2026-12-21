import "./supabase-client.js";
import "./social-normalize.css";
import "./promotions.css";
import "./product-gallery.css";
import "./floating-actions.js";
import "./integrations.js";
import "./consent.css";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  categorySlugFromName,
  getCategoryBySlug,
} from "./catalog.js";
import { DEFAULT_BLOGS } from "./blog-catalog.js";
import { SITE_CONFIG, absoluteUrl } from "./seo.config.js";
import { initSmartSearch } from "./smart-search.js";
import { applyStoreTheme } from "./theme-config.js";
import {
  KARACHI_DELIVERY_AREAS,
  LEADERSHIP_TEAM,
  PAYMENT_METHODS,
  STORAGE_KEYS,
  STORE_BRAND,
  formatPKR,
  getPaymentAccounts,
} from "./store-config.js";
import {
  buildOrderMessage,
  calculateOrder,
  configuredWhatsApp,
  createOrderId,
  formatBouquetPrice,
  money,
  productOptions,
  validateOrder,
} from "./order-engine.js";

function getGlobalSettings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || "{}");
  } catch {
    return {};
  }
}

function whatsappUrl(message) {
  const settings = getGlobalSettings();
  const number = configuredWhatsApp(settings, SITE_CONFIG.whatsapp);
  if (!number) return "#whatsapp-not-configured";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

const contentEscape = (value) =>
  String(value ?? "").replace(
    /[&<>'"]/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '"': "&quot;",
      })[character],
  );

function sanitizeRichHtml(value) {
  const template = document.createElement("template");
  template.innerHTML = String(value || "");
  template.content
    .querySelectorAll("script,style,iframe,object,embed,form")
    .forEach((node) => node.remove());
  template.content.querySelectorAll("*").forEach((node) => {
    [...node.attributes].forEach((attribute) => {
      const name = attribute.name.toLowerCase();
      const content = attribute.value.trim().toLowerCase();
      if (
        name.startsWith("on") ||
        ((name === "href" || name === "src") && content.startsWith("javascript:"))
      ) {
        node.removeAttribute(attribute.name);
      }
    });
  });
  return template.innerHTML;
}

function richTextToPlain(value) {
  const template = document.createElement("template");
  template.innerHTML = sanitizeRichHtml(value);
  return (template.content.textContent || "").replace(/\s+/g, " ").trim();
}

function setNamedMeta(name, content) {
  let meta = document.querySelector(`meta[name="${name}"]`);
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = name;
    document.head.appendChild(meta);
  }
  meta.content = content || "";
}

function setPropertyMeta(property, content) {
  let meta = document.querySelector(`meta[property="${property}"]`);
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("property", property);
    document.head.appendChild(meta);
  }
  meta.content = content || "";
}

function setCanonical(href) {
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  canonical.href = href;
}

const onReady = (fn) => {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn, { once: true });
  } else {
    fn();
  }
};

onReady(() => {
  const page = document.body.dataset.page || "";
  const searchParams = new URLSearchParams(window.location.search);
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const isNestedProductDetail =
    pathParts[0]?.toLowerCase() === "product" && pathParts.length >= 3;
  const isNestedProductCategory =
    pathParts[0]?.toLowerCase() === "product" &&
    pathParts.length === 2 &&
    !/^product\.html$/i.test(pathParts[1]);
  const isPrettyBlog =
    pathParts[0]?.toLowerCase() === "blog" && Boolean(pathParts[1]);

  const routeName = (
    isNestedProductDetail
      ? "product-detail"
      : isNestedProductCategory
        ? "product"
        : isPrettyBlog
          ? "blog-detail"
          : pathParts.at(-1) || "index"
  )
    .replace(/\.html$/i, "")
    .toLowerCase();

  const isRoute = (name) => routeName === name;

  const productSlug = isNestedProductDetail
    ? decodeURIComponent(pathParts[2]).replace(/\.html$/i, "")
    : searchParams.get("slug") || searchParams.get("product");

  const categorySlug = isNestedProductDetail || isNestedProductCategory
    ? decodeURIComponent(pathParts[1]).replace(/\.html$/i, "")
    : searchParams.get("category") || "";

  const blogSlug = isPrettyBlog
    ? decodeURIComponent(pathParts[1]).replace(/\.html$/i, "")
    : searchParams.get("blog") || searchParams.get("slug");

  const isLocalPreview = ["localhost", "127.0.0.1", "::1"].includes(
    location.hostname,
  );

  const globalSettings = getGlobalSettings();
  applyStoreTheme(
    globalSettings.theme || "karachi-emerald",
    globalSettings.primaryColor || "#0F3D2E",
  );

  if (globalSettings.businessName) {
    const storeName = globalSettings.businessName;
    document
      .querySelectorAll(".footer-grid h3:first-child")
      .forEach((node) => (node.textContent = storeName));
  }

  const managedInventory = (() => {
    try {
      const stored = JSON.parse(
        localStorage.getItem(STORAGE_KEYS.inventory) || "null",
      );
      if (!Array.isArray(stored) || !stored.length) return DEFAULT_PRODUCTS;
      const defaultsById = new Map(
        DEFAULT_PRODUCTS.map((item) => [item.id, item]),
      );
      const mergedStored = stored.map((item) => {
        const base = defaultsById.get(item.id) || {};
        return {
          ...base,
          ...item,
          categorySlug:
            item.categorySlug ||
            base.categorySlug ||
            categorySlugFromName(item.category),
        };
      });
      const storedIds = new Set(mergedStored.map((item) => item.id));
      return [
        ...mergedStored,
        ...DEFAULT_PRODUCTS.filter((item) => !storedIds.has(item.id)),
      ];
    } catch {
      return DEFAULT_PRODUCTS;
    }
  })();

  const visibleProducts = managedInventory.filter(
    (product) => product.enabled ?? product.status === "active",
  );

  const productHref = (productOrSlug, explicitCatSlug = "") => {
    if (productOrSlug && typeof productOrSlug === "object") {
      const catSlug =
        productOrSlug.categorySlug ||
        categorySlugFromName(productOrSlug.category) ||
        "money-bouquets";
      const slug = productOrSlug.slug || productOrSlug.id;
      return `/product/${encodeURIComponent(catSlug)}/${encodeURIComponent(slug)}`;
    }
    const slug = String(productOrSlug || "");
    const found = managedInventory.find(
      (item) => item.slug === slug || item.id === slug,
    );
    const catSlug =
      explicitCatSlug ||
      found?.categorySlug ||
      categorySlugFromName(found?.category) ||
      "money-bouquets";
    return `/product/${encodeURIComponent(catSlug)}/${encodeURIComponent(slug)}`;
  };
  const categoryProductHref = (slug) =>
    slug ? `/product/${encodeURIComponent(slug)}` : "/product";
  const blogHref = (slug) => `/blog/${encodeURIComponent(slug)}`;

  // Ensure legal links exist in footer
  document.querySelectorAll(".footer-links").forEach((group) => {
    if (
      !group.querySelector('a[href="/privacy-policy"]') &&
      !group.querySelector('a[href="privacy-policy.html"]') &&
      /return|payment|contact|shipping/i.test(
        group.textContent + group.parentElement?.textContent,
      )
    ) {
      group.insertAdjacentHTML(
        "beforeend",
        '<a href="/privacy-policy">Privacy Policy</a><a href="/terms">Terms &amp; Conditions</a>',
      );
    }
  });

  // Social links
  const socialMap = {
    Facebook: globalSettings.facebook || SITE_CONFIG.socials.facebook,
    Instagram: globalSettings.instagram || SITE_CONFIG.socials.instagram,
    YouTube: globalSettings.youtube || SITE_CONFIG.socials.youtube,
    TikTok: globalSettings.tiktok || SITE_CONFIG.socials.tiktok,
  };
  Object.entries(socialMap).forEach(([name, url]) => {
    document
      .querySelectorAll(`.socials a[aria-label="${name}"]`)
      .forEach((link) => {
        if (url) {
          link.href = url;
          return;
        }
        link.removeAttribute("href");
        link.removeAttribute("target");
        link.setAttribute("aria-disabled", "true");
        link.title = `${name} profile coming soon`;
      });
  });

  // Accessibility skip link & lazy images
  if (!document.querySelector(".skip-link")) {
    const skipLink = document.createElement("a");
    skipLink.className = "skip-link";
    skipLink.href = "#main-content";
    skipLink.textContent = "Skip to main content";
    document.body.prepend(skipLink);
  }
  const mainEl = document.querySelector("main");
  if (mainEl && !mainEl.id) mainEl.id = "main-content";

  initSmartSearch({ products: visibleProducts, productHref });

  document.querySelectorAll("img").forEach((image) => {
    image.decoding = "async";
    if (image.getAttribute("fetchpriority") !== "high") image.loading = "lazy";
  });

  document.querySelectorAll(".footer-bottom span").forEach((item) => {
    item.textContent = item.textContent.replace(
      /\(c\)\s*20\d{2}/i,
      `\u00A9 ${new Date().getFullYear()}`,
    );
  });

  // Scheduled promotions
  const scheduledIsLive = (item) =>
    item.enabled &&
    (!item.start || Date.now() >= new Date(item.start).getTime()) &&
    (!item.end || Date.now() <= new Date(item.end).getTime());

  const promotionEvents = (() => {
    try {
      return (
        JSON.parse(localStorage.getItem(STORAGE_KEYS.events)) || []
      ).filter(scheduledIsLive);
    } catch {
      return [];
    }
  })();

  const productOffer = (product) =>
    promotionEvents
      .filter((offer) => {
        const scope = offer.productScope || "all";
        if (scope === "all") return true;
        if (scope === "category") return offer.targetCategory === product.category;
        return (offer.productIds || []).some((id) =>
          [product.id, product.sku, product.slug].includes(id),
        );
      })
      .filter(
        (offer) => Number(product.price || 0) >= Number(offer.minimumOrder || 0),
      )
      .sort(
        (a, b) => Number(b.discountValue || 0) - Number(a.discountValue || 0),
      )[0];

  const offerDetails = (product) => {
    const offer = productOffer(product);
    const price = Number(product.price || 0);
    const discount = !offer
      ? 0
      : offer.discountType === "fixed"
        ? Math.min(price, Number(offer.discountValue || 0))
        : Math.min(price, (price * Number(offer.discountValue || 0)) / 100);
    const settingsMode = globalSettings.deliveryMode || "separate";
    const mode =
      offer?.deliveryMode && offer.deliveryMode !== "default"
        ? offer.deliveryMode
        : settingsMode;
    const deliveryFee =
      mode === "separate"
        ? Number(offer?.deliveryFee || globalSettings.deliveryFee || 350)
        : 0;
    return {
      offer,
      price,
      discount,
      finalPrice: Math.max(0, price - discount),
      mode,
      deliveryFee,
    };
  };

  const WHATSAPP_BTN_SVG =
    '<svg class="btn-icon-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.79 14.01c-.24.68-1.42 1.3-1.97 1.38-.51.08-1.15.11-1.86-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.39 1.47.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.35.07.12.07.72-.17 1.4Z"/></svg>';

  const renderProductCardHtml = (product, options = {}) => {
    const { marquee = false, clone = false } = options;
    const out = Number(product.stock) <= 0;
    const catSlug = product.categorySlug || categorySlugFromName(product.category);
    const href = productHref(product);
    const tabAttr = clone ? ' tabindex="-1"' : "";
    const hasCompare =
      Number(product.comparePrice) > Number(product.price || 0);
    const badgeText = out
      ? "Made to Order"
      : product.badge || (product.featured ? "Best Seller" : "Same-Day Karachi");
    const denomHint =
      Array.isArray(product.denominations) && product.denominations.length
        ? `PKR ${product.denominations.map((d) => d.toLocaleString("en-PK")).join(" · ")} notes`
        : product.category;

    return `<article class="product-card${marquee ? " marquee-product-card" : ""}" data-product-card data-category="all ${contentEscape(catSlug)}${product.featured ? " best" : ""}" data-price="${Number(product.price || 0)}" data-denominations="${(product.denominations || []).join(",")}">
      <a class="image-link" href="${href}"${tabAttr}><img src="${contentEscape(product.image)}" alt="${contentEscape(product.imageAlt || product.name)}" width="1080" height="1080" loading="lazy" decoding="async"></a>
      <span class="badge-light product-badge">${contentEscape(badgeText)}</span>
      <div class="product-body">
        <small style="color:var(--secondary);font-weight:700;font-size:12px;">${contentEscape(denomHint)}</small>
        <h3><a href="${href}"${tabAttr}>${contentEscape(product.name)}</a></h3>
        <div class="price-row">
          <span class="price">${formatBouquetPrice(product.price)}</span>
          ${hasCompare ? `<span class="old-price">${formatPKR(product.comparePrice)}</span>` : ""}
        </div>
        <a class="btn btn-whatsapp card-button" href="${href}"${tabAttr}>${WHATSAPP_BTN_SVG}WhatsApp Order</a>
      </div>
    </article>`;
  };

  // Dynamic announcement bar override from admin events
  try {
    const storedEvents = localStorage.getItem(STORAGE_KEYS.events);
    if (storedEvents !== null) {
      const activeEvent = (JSON.parse(storedEvents) || [])
        .filter(scheduledIsLive)
        .sort((a, b) => new Date(b.start) - new Date(a.start))[0];
      if (activeEvent) {
        document.querySelectorAll(".announcement-bar").forEach((bar) => {
          bar.hidden = false;
          const track = bar.querySelector(".announcement-track");
          if (track) {
            const group = `<span><span class="material-symbols-outlined">celebration</span>${contentEscape(activeEvent.message)}</span>${activeEvent.code ? `<b>Use code: ${contentEscape(activeEvent.code)}</b>` : ""}${activeEvent.secondary ? `<span>${contentEscape(activeEvent.secondary)}</span>` : ""}`;
            track.innerHTML =
              group +
              group
                .replaceAll("<span", '<span aria-hidden="true"')
                .replaceAll("<b", '<b aria-hidden="true"');
          }
        });
      }
    }
  } catch {}

  // Homepage Featured Product Category Pills (capped at max 6)
  const homeCategoryPills = document.querySelector("[data-home-category-pills]");
  if (homeCategoryPills) {
    let sourceCategories = DEFAULT_CATEGORIES;
    try {
      const storedCats = JSON.parse(
        localStorage.getItem(STORAGE_KEYS.categories) || "null",
      );
      if (Array.isArray(storedCats) && storedCats.length) {
        sourceCategories = storedCats.map((cat, idx) =>
          typeof cat === "string"
            ? {
                name: cat,
                slug: categorySlugFromName(cat),
                enabled: true,
                sortOrder: idx + 1,
              }
            : {
                ...cat,
                slug: cat.slug || categorySlugFromName(cat.name),
                enabled: cat.enabled ?? true,
              },
        );
      }
    } catch {}
    const cappedCategories = sourceCategories
      .filter((item) => item && item.enabled !== false && item.name)
      .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99))
      .slice(0, 6);
    if (cappedCategories.length) {
      homeCategoryPills.innerHTML = cappedCategories
        .map(
          (cat) =>
            `<a class="pkr-pill" href="${categoryProductHref(cat.slug)}">${contentEscape(cat.name)}</a>`,
        )
        .join("");
    }
  }

  // About Page Configurable Leadership Profiles (Owner & Manager alternating rows)
  const leadershipList = document.querySelector("[data-leadership-list]");
  if (leadershipList && Array.isArray(LEADERSHIP_TEAM) && LEADERSHIP_TEAM.length) {
    const phoneIconSvg =
      '<svg class="leader-inline-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
    const igSvg =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>';
    const fbSvg =
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>';
    const liSvg =
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z"/></svg>';

    leadershipList.innerHTML = LEADERSHIP_TEAM.map((person, index) => {
      const isReversed = index % 2 === 1;
      const waDigits = String(
        person.whatsappNumber || configuredWhatsApp() || "923161013991",
      ).replace(/\D/g, "");
      const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(person.whatsappText || `Assalam-o-Alaikum, I would like to connect with ${person.role} at Karachi Bouquet.`)}`;
      const socials = person.socials || {};
      const socialHtml = [
        socials.instagram
          ? `<a class="leader-social-btn" href="${contentEscape(socials.instagram)}" target="_blank" rel="noreferrer" aria-label="${contentEscape(person.role)} Instagram">${igSvg}</a>`
          : "",
        socials.facebook
          ? `<a class="leader-social-btn" href="${contentEscape(socials.facebook)}" target="_blank" rel="noreferrer" aria-label="${contentEscape(person.role)} Facebook">${fbSvg}</a>`
          : "",
        socials.linkedin
          ? `<a class="leader-social-btn" href="${contentEscape(socials.linkedin)}" target="_blank" rel="noreferrer" aria-label="${contentEscape(person.role)} LinkedIn">${liSvg}</a>`
          : "",
      ]
        .filter(Boolean)
        .join("");

      const copyBlock = `<div class="leader-copy">
        <span class="leader-role">${contentEscape(person.role)}</span>
        <h3>${contentEscape(person.name)}</h3>
        <p>${contentEscape(person.bio)}</p>
        <div class="leader-contact-row">
          <a class="leader-phone-link tabular-nums" href="${contentEscape(person.phoneHref || `tel:+${waDigits}`)}" aria-label="Call ${contentEscape(person.role)} at ${contentEscape(person.phoneDisplay)}">
            ${phoneIconSvg}<span>${contentEscape(person.phoneDisplay)}</span>
          </a>
          <a class="btn btn-whatsapp leader-wa-btn" href="${waHref}" target="_blank" rel="noreferrer" aria-label="Message ${contentEscape(person.role)} on WhatsApp">
            ${WHATSAPP_BTN_SVG}WhatsApp
          </a>
        </div>
        ${socialHtml ? `<div class="leader-socials" aria-label="${contentEscape(person.role)} social links">${socialHtml}</div>` : ""}
      </div>`;

      const mediaBlock = `<figure class="leader-media">
        <img src="${contentEscape(person.image)}" alt="${contentEscape(person.imageAlt || person.name)}" width="1080" height="1080" loading="lazy" decoding="async">
      </figure>`;

      return `<article class="leader-row${isReversed ? " leader-row--reverse" : ""}" data-leader-id="${contentEscape(person.id)}">${isReversed ? mediaBlock + copyBlock : copyBlock + mediaBlock}</article>`;
    }).join("");
  }

  // Payment Page Configurable Accounts Grid (Meezan Bank, JazzCash, EasyPaisa)
  const paymentAccountsGrid = document.querySelector("[data-payment-accounts-grid]");
  if (paymentAccountsGrid) {
    const accounts = getPaymentAccounts();
    const cards = [
      {
        key: "meezan-bank",
        data: accounts.meezanBank,
        logoW: 364,
        logoH: 113,
        copyLabel: "Copy IBAN",
        copyValue: accounts.meezanBank.iban,
        rows: [
          { label: "Account Title", value: accounts.meezanBank.accountTitle, numeric: false },
          { label: "Account No.", value: accounts.meezanBank.accountNumber, numeric: true },
          { label: "IBAN", value: accounts.meezanBank.iban, numeric: true, iban: true },
        ],
      },
      {
        key: "jazzcash",
        data: accounts.jazzcash,
        logoW: 170,
        logoH: 140,
        copyLabel: "Copy Number",
        copyValue: accounts.jazzcash.accountNumber,
        rows: [
          { label: "Account Title", value: accounts.jazzcash.accountTitle, numeric: false },
          { label: "JazzCash No.", value: accounts.jazzcash.accountNumber, numeric: true },
        ],
      },
      {
        key: "easypaisa",
        data: accounts.easypaisa,
        logoW: 608,
        logoH: 134,
        copyLabel: "Copy Number",
        copyValue: accounts.easypaisa.accountNumber,
        rows: [
          { label: "Account Title", value: accounts.easypaisa.accountTitle, numeric: false },
          { label: "EasyPaisa No.", value: accounts.easypaisa.accountNumber, numeric: true },
        ],
      },
    ];

    paymentAccountsGrid.innerHTML = cards
      .map(
        (card) => `<article class="payment-account-card" data-payment-card="${contentEscape(card.key)}">
          <div class="payment-account-logo">
            <img src="${contentEscape(card.data.logo)}" alt="${contentEscape(card.data.logoAlt)}" class="h-8 w-auto object-contain" width="${card.logoW}" height="${card.logoH}" loading="lazy" decoding="async" />
          </div>
          <h3>${contentEscape(card.data.label)}</h3>
          <dl class="payment-account-meta">
            ${card.rows
              .map(
                (r) =>
                  `<div><dt>${contentEscape(r.label)}</dt><dd class="${r.numeric ? "tabular-nums" : ""}${r.iban ? " payment-iban" : ""}">${contentEscape(r.value)}</dd></div>`,
              )
              .join("")}
          </dl>
          <p class="payment-account-note">${contentEscape(card.data.note || "")}</p>
          <button class="copy-account-btn" type="button" data-copy-value="${contentEscape(card.copyValue)}">${contentEscape(card.copyLabel)}</button>
        </article>`,
      )
      .join("");

    paymentAccountsGrid.addEventListener("click", async (event) => {
      const btn = event.target.closest("[data-copy-value]");
      if (!btn) return;
      const val = btn.dataset.copyValue || "";
      const original = btn.textContent;
      try {
        await navigator.clipboard?.writeText(val);
        btn.textContent = "Copied!";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove("copied");
        }, 1800);
      } catch {
        btn.textContent = val;
      }
    });
  }

  // Homepage Continuous Right-to-Left Featured Product Marquee
  const featuredMarqueeTrack = document.querySelector("[data-featured-marquee]");
  if (featuredMarqueeTrack) {
    const featuredList = visibleProducts.filter((item) => item.featured);
    const displayList = featuredList.length >= 4 ? featuredList : visibleProducts;
    const primaryCards = displayList
      .map((item) => renderProductCardHtml(item, { marquee: true, clone: false }))
      .join("");
    const cloneCards = displayList
      .map((item) => renderProductCardHtml(item, { marquee: true, clone: true }))
      .join("");
    featuredMarqueeTrack.innerHTML = `<div class="featured-marquee-group">${primaryCards}</div><div class="featured-marquee-group marquee-clone" aria-hidden="true">${cloneCards}</div>`;
  }

  // Unified Product Catalog Page (`/product` and `/product/<category-slug>`)
  const storefrontGrid = document.querySelector("[data-storefront-grid]");
  if (isRoute("product") && storefrontGrid) {
    const titleEl = document.querySelector("[data-catalog-title]");
    const descEl = document.querySelector("[data-catalog-description]");
    const eyebrowEl = document.querySelector("[data-catalog-eyebrow]");
    const crumbSep = document.querySelector("[data-catalog-crumb-sep]");
    const crumbEl = document.querySelector("[data-catalog-breadcrumb]");
    const switcherEl = document.querySelector("[data-catalog-switcher]");
    const denomWrap = document.querySelector("[data-denomination-filter-wrap]");
    const denomButtons = [...document.querySelectorAll("[data-denom-filter]")];
    const priceSelect = document.querySelector("[data-price-filter]");
    const sortSelect = document.querySelector("[data-sort-filter]");
    const countEl = document.querySelector("[data-catalog-count]");
    const emptyEl = document.querySelector("[data-catalog-empty]");
    const searchInputs = [...document.querySelectorAll("[data-search-products]")];

    let activeCatSlug = getCategoryBySlug(categorySlug)?.slug || "all";
    let activeDenom = "all";
    let activePriceBand = "all";
    let activeSort = "featured";
    let searchTerm = (searchParams.get("q") || "").trim().toLowerCase();

    searchInputs.forEach((input) => {
      if (searchTerm) input.value = searchTerm;
    });

    const renderCatalogHeader = () => {
      const activeCategory =
        activeCatSlug !== "all" ? getCategoryBySlug(activeCatSlug) : null;
      if (activeCategory) {
        document.title = `${activeCategory.name} in Karachi | ${STORE_BRAND.name}`;
        setNamedMeta("description", activeCategory.description);
        setPropertyMeta("og:title", `${activeCategory.name} | ${STORE_BRAND.name}`);
        setPropertyMeta("og:description", activeCategory.description);
        setCanonical(absoluteUrl(categoryProductHref(activeCategory.slug)));
        if (titleEl) titleEl.textContent = activeCategory.name;
        if (descEl) descEl.textContent = activeCategory.description;
        if (eyebrowEl) {
          eyebrowEl.innerHTML = `<span class="material-symbols-outlined">local_florist</span>${contentEscape(activeCategory.badge || "Karachi Bouquet Collection")}`;
        }
        if (crumbSep) crumbSep.hidden = false;
        if (crumbEl) {
          crumbEl.hidden = false;
          crumbEl.textContent = activeCategory.name;
        }
      } else {
        document.title = `Product | Money, Chocolate & Snack Bouquets | ${STORE_BRAND.name}`;
        setNamedMeta(
          "description",
          "Explore Karachi Bouquet products—PKR Money Bouquets, Ferrero Rocher Chocolate Bouquets, Gourmet Snack Bouquets, and custom celebration hampers delivered across Karachi.",
        );
        setCanonical(absoluteUrl("/product"));
        if (titleEl) titleEl.textContent = "Handcrafted Bouquets & Custom Gifts";
        if (descEl) {
          descEl.textContent =
            "Filter PKR money bouquets, Ferrero Rocher chocolate arrangements, gourmet snack bouquets, and bespoke occasion hampers with same-day Karachi delivery.";
        }
        if (eyebrowEl) {
          eyebrowEl.innerHTML =
            '<span class="material-symbols-outlined">local_florist</span>Karachi Bouquet Catalog';
        }
        if (crumbSep) crumbSep.hidden = true;
        if (crumbEl) {
          crumbEl.hidden = true;
          crumbEl.textContent = "";
        }
      }

      if (switcherEl) {
        switcherEl.innerHTML = [
          `<a class="filter-btn ${activeCatSlug === "all" ? "active" : ""}" href="/product" data-filter="all">All Products</a>`,
          ...DEFAULT_CATEGORIES.filter((c) => c.enabled)
            .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
            .map(
              (cat) =>
                `<a class="filter-btn ${activeCatSlug === cat.slug ? "active" : ""}" href="${categoryProductHref(cat.slug)}" data-filter="${contentEscape(cat.slug)}">${contentEscape(cat.name)}</a>`,
            ),
        ].join("");
      }
    };

    const controlsBarEl = document.querySelector("[data-catalog-controls-bar]");

    const renderCatalogProducts = () => {
      const categoryScoped =
        activeCatSlug === "all"
          ? visibleProducts
          : visibleProducts.filter(
              (item) =>
                (item.categorySlug || categorySlugFromName(item.category)) ===
                activeCatSlug,
            );

      const showDenoms = activeCatSlug === "money-bouquets";
      if (denomWrap) denomWrap.hidden = !showDenoms;
      if (controlsBarEl) controlsBarEl.classList.toggle("has-denoms", showDenoms);
      if (!showDenoms && activeDenom !== "all") {
        activeDenom = "all";
        denomButtons.forEach((b) =>
          b.classList.toggle("active", b.dataset.denomFilter === "all"),
        );
      }

      let filtered = [...categoryScoped];

      if (showDenoms && activeDenom !== "all") {
        const denomNum = Number(activeDenom);
        filtered = filtered.filter(
          (item) =>
            Array.isArray(item.denominations) &&
            item.denominations.includes(denomNum),
        );
      }

      if (activePriceBand === "under-5000") {
        filtered = filtered.filter((item) => Number(item.price) < 5000);
      } else if (activePriceBand === "5000-10000") {
        filtered = filtered.filter(
          (item) => Number(item.price) >= 5000 && Number(item.price) <= 10000,
        );
      } else if (activePriceBand === "over-10000") {
        filtered = filtered.filter((item) => Number(item.price) > 10000);
      }

      if (searchTerm) {
        filtered = filtered.filter((item) => {
          const haystack = [
            item.name,
            item.category,
            item.categorySlug,
            item.badge,
            item.sku,
            (item.denominations || []).join(" "),
          ]
            .join(" ")
            .toLowerCase();
          return haystack.includes(searchTerm);
        });
      }

      if (activeSort === "price-asc") {
        filtered.sort((a, b) => Number(a.price) - Number(b.price));
      } else if (activeSort === "price-desc") {
        filtered.sort((a, b) => Number(b.price) - Number(a.price));
      } else {
        filtered.sort(
          (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
        );
      }

      if (activeCatSlug === "all") {
        storefrontGrid.classList.add("catalog-grouped");
        const orderedCategories = DEFAULT_CATEGORIES.filter((c) => c.enabled).sort(
          (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0),
        );
        const sectionsHtml = orderedCategories
          .map((cat) => {
            const catItems = filtered.filter(
              (item) =>
                (item.categorySlug || categorySlugFromName(item.category)) ===
                cat.slug,
            );
            if (!catItems.length) return "";
            const previewItems = catItems.slice(0, 4);
            return `<section class="catalog-category-section" aria-labelledby="cat-sec-${contentEscape(cat.slug)}">
              <div class="catalog-section-head">
                <div>
                  <h2 id="cat-sec-${contentEscape(cat.slug)}">${contentEscape(cat.name)}</h2>
                  <p>${contentEscape(cat.tagline || cat.description)}</p>
                </div>
                <a class="inline-link catalog-view-all" href="${categoryProductHref(cat.slug)}" data-category-view-all="${contentEscape(cat.slug)}">View All<span class="material-symbols-outlined">arrow_forward</span></a>
              </div>
              <div class="catalog-section-grid">
                ${previewItems.map((item) => renderProductCardHtml(item)).join("")}
              </div>
            </section>`;
          })
          .filter(Boolean)
          .join("");
        storefrontGrid.innerHTML = sectionsHtml;
      } else {
        storefrontGrid.classList.remove("catalog-grouped");
        storefrontGrid.innerHTML = filtered
          .map((item) => renderProductCardHtml(item))
          .join("");
      }

      if (countEl) {
        countEl.textContent = `${filtered.length} product${filtered.length === 1 ? "" : "s"} found`;
      }
      if (emptyEl) emptyEl.hidden = filtered.length > 0;
    };

    const navigateToCategory = (slug, scrollTop = false) => {
      activeCatSlug = slug || "all";
      const nextUrl =
        activeCatSlug === "all" ? "/product" : categoryProductHref(activeCatSlug);
      if (window.location.pathname !== nextUrl) {
        window.history.pushState({ category: activeCatSlug }, "", nextUrl);
      }
      renderCatalogHeader();
      renderCatalogProducts();
      if (scrollTop) {
        const heroTop = document.querySelector(".page-hero");
        if (heroTop) {
          heroTop.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
    };

    switcherEl?.addEventListener("click", (event) => {
      const link = event.target.closest("[data-filter]");
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      event.preventDefault();
      navigateToCategory(link.dataset.filter || "all", false);
    });

    storefrontGrid.addEventListener("click", (event) => {
      const viewAllLink = event.target.closest("[data-category-view-all]");
      if (
        !viewAllLink ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      event.preventDefault();
      navigateToCategory(viewAllLink.dataset.categoryViewAll || "all", true);
    });

    window.addEventListener("popstate", () => {
      const parts = window.location.pathname.split("/").filter(Boolean);
      const poppedSlug =
        parts[0]?.toLowerCase() === "product" && parts[1]
          ? decodeURIComponent(parts[1]).replace(/\.html$/i, "")
          : "";
      activeCatSlug = getCategoryBySlug(poppedSlug)?.slug || "all";
      renderCatalogHeader();
      renderCatalogProducts();
    });

    denomButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        denomButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeDenom = btn.dataset.denomFilter || "all";
        renderCatalogProducts();
      });
    });

    priceSelect?.addEventListener("change", () => {
      activePriceBand = priceSelect.value || "all";
      renderCatalogProducts();
    });

    sortSelect?.addEventListener("change", () => {
      activeSort = sortSelect.value || "featured";
      renderCatalogProducts();
    });

    searchInputs.forEach((input) => {
      input.addEventListener("input", () => {
        searchTerm = input.value.trim().toLowerCase();
        searchInputs.forEach((other) => {
          if (other !== input) other.value = input.value;
        });
        renderCatalogProducts();
      });
    });

    renderCatalogHeader();
    renderCatalogProducts();
  }

  // Blog List & Blog Detail
  try {
    const storedBlogs = localStorage.getItem(STORAGE_KEYS.blogs);
    const isBlogList = isRoute("blog");
    const isBlogDetail = isRoute("blog-detail");
    if (isBlogList || isBlogDetail) {
      const savedBlogs = JSON.parse(storedBlogs || "[]") || [];
      const allBlogs =
        Array.isArray(savedBlogs) && savedBlogs.length
          ? savedBlogs
          : DEFAULT_BLOGS;
      const session = JSON.parse(
        localStorage.getItem(STORAGE_KEYS.session) || "null",
      );
      const canPreview =
        searchParams.get("preview") === "1" &&
        ["admin", "super_admin"].includes(session?.role);

      if (isBlogList) {
        const published = allBlogs.filter((item) => item.enabled);
        if (published.length) {
          const featured =
            published.find((item) => item.featured) || published[0];
          const others = published.filter((item) => item.id !== featured.id);
          const lead = document.querySelector(".blog-lead");
          const top = document.querySelector(".blog-top-row");
          const grid = document.querySelector(".editorial-grid");
          if (lead) {
            lead.href = blogHref(featured.slug);
            lead.innerHTML = `<div class="blog-lead-image"><img src="${contentEscape(featured.image)}" alt="${contentEscape(featured.coverAlt || featured.title)}" width="1200" height="630" fetchpriority="high" decoding="async"></div><div class="blog-lead-copy"><span>Featured guide</span><h2>${contentEscape(featured.title)}</h2><p>${contentEscape(featured.excerpt)}</p><small>By ${contentEscape(featured.author)} · ${Number(featured.readTime) || 4} min read</small></div>`;
          }
          if (top) {
            top.innerHTML = others
              .slice(0, 3)
              .map(
                (item) =>
                  `<a href="${blogHref(item.slug)}"><img src="${contentEscape(item.image)}" alt="${contentEscape(item.coverAlt || item.title)}" width="640" height="400" loading="lazy" decoding="async"><h3>${contentEscape(item.title)}</h3><small>${contentEscape(item.category)} · ${Number(item.readTime) || 4} min read</small></a>`,
              )
              .join("");
          }
          if (grid) {
            grid.innerHTML = published
              .map(
                (item) =>
                  `<article class="blog-card"><a href="${blogHref(item.slug)}"><div class="blog-media"><img src="${contentEscape(item.image)}" alt="${contentEscape(item.coverAlt || item.title)}" width="640" height="400" loading="lazy" decoding="async"><span class="badge-light">${contentEscape(item.category)}</span></div><div class="blog-body"><h3>${contentEscape(item.title)}</h3><p>${contentEscape(item.excerpt)}</p><span class="blog-meta">${Number(item.readTime) || 4} min read</span><span class="inline-link">Read Guide <span class="material-symbols-outlined">arrow_forward</span></span></div></a></article>`,
              )
              .join("");
          }
        }
      }

      if (isBlogDetail) {
        const item =
          allBlogs.find(
            (blog) => blog.slug === blogSlug && (blog.enabled || canPreview),
          ) || allBlogs[0];
        if (item) {
          document.title = item.seoTitle || `${item.title} | ${STORE_BRAND.name}`;
          setNamedMeta("description", item.metaDescription || item.excerpt);
          setNamedMeta("keywords", item.keywords || "");
          setNamedMeta(
            "robots",
            item.seoIndex && item.enabled
              ? "index, follow, max-image-preview:large"
              : "noindex, nofollow",
          );
          const canonicalUrl = absoluteUrl(blogHref(item.slug));
          setCanonical(canonicalUrl);
          setPropertyMeta("og:title", item.title);
          setPropertyMeta("og:description", item.metaDescription || item.excerpt);
          setPropertyMeta("og:url", canonicalUrl);
          setPropertyMeta("og:image", absoluteUrl(item.image));

          const heading = document.querySelector(".article-heading");
          if (heading) {
            const h1 = heading.querySelector("h1");
            const intro = heading.querySelector(".article-intro");
            const eyebrow = heading.querySelector(".eyebrow");
            const breadcrumbCurrent = heading.querySelector(
              ".breadcrumb span:last-child",
            );
            const strong = heading.querySelector(".article-meta strong");
            const initials = heading.querySelector(".author-avatar");
            const time = heading.querySelector("time");
            const read = heading.querySelector(".article-meta > span:last-child");
            if (h1) h1.textContent = item.title;
            if (intro) intro.textContent = item.excerpt;
            if (eyebrow) eyebrow.textContent = item.category;
            if (breadcrumbCurrent) breadcrumbCurrent.textContent = item.category;
            if (strong) strong.textContent = item.author;
            if (initials) {
              initials.textContent = item.author
                .split(/\s+/)
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
            }
            if (time && item.publishDate) {
              time.dateTime = item.publishDate;
              time.innerHTML = `<span class="material-symbols-outlined">calendar_today</span>${new Date(`${item.publishDate}T00:00:00`).toLocaleDateString("en-PK", { dateStyle: "long" })}`;
            }
            if (read) {
              read.innerHTML = `<span class="material-symbols-outlined">schedule</span>${Number(item.readTime) || 4} min read`;
            }
          }
          const image = document.querySelector(".article-media img");
          if (image) {
            image.src = item.image;
            image.alt = item.coverAlt || item.title;
          }
          const article = document.querySelector(".article-content");
          if (article) {
            const content = String(item.content || "");
            article.innerHTML = /<[a-z][\s\S]*>/i.test(content)
              ? sanitizeRichHtml(content)
              : content
                  .split(/\n{2,}/)
                  .filter(Boolean)
                  .map(
                    (paragraph, index) =>
                      `<p${index === 0 ? ' class="article-lead"' : ""}>${contentEscape(paragraph).replaceAll("\n", "<br>")}</p>`,
                  )
                  .join("");
          }
          document
            .querySelectorAll("[data-share-title]")
            .forEach((box) => (box.dataset.shareTitle = item.title));
          const related = document.querySelector(".related-articles");
          if (related) {
            related.innerHTML = allBlogs
              .filter((blog) => blog.enabled && blog.id !== item.id)
              .slice(0, 3)
              .map(
                (blog) =>
                  `<a class="related-story" href="${blogHref(blog.slug)}"><span class="material-symbols-outlined">menu_book</span><div><small>${contentEscape(blog.category)} · ${Number(blog.readTime) || 4} min read</small><h3>${contentEscape(blog.title)}</h3></div></a>`,
              )
              .join("");
          }
        }
      }
    }
  } catch {}

  // Product Detail Page (`/product/<category-slug>/<item-slug>` or `product-detail.html?slug=...`)
  if (isRoute("product-detail")) {
    const product =
      managedInventory.find(
        (item) => item.slug === productSlug || item.id === productSlug,
      ) || visibleProducts[0];

    if (product) {
      const catSlug =
        product.categorySlug || categorySlugFromName(product.category);
      const canonicalUrl = absoluteUrl(productHref(product));

      document.title =
        product.seoTitle || `${product.name} | ${STORE_BRAND.name}`;
      const metaDesc =
        product.metaDescription || richTextToPlain(product.description) || "";
      setNamedMeta("description", metaDesc);
      setNamedMeta(
        "robots",
        product.seoIndex && product.enabled
          ? "index, follow, max-image-preview:large"
          : "noindex, nofollow",
      );
      setCanonical(canonicalUrl);
      setPropertyMeta("og:type", "product");
      setPropertyMeta("og:title", product.name);
      setPropertyMeta("og:description", metaDesc);
      setPropertyMeta("og:url", canonicalUrl);
      setPropertyMeta("og:image", absoluteUrl(product.image));
      setPropertyMeta("og:image:alt", product.imageAlt || product.name);
      setNamedMeta("twitter:card", "summary_large_image");
      setNamedMeta("twitter:title", product.name);
      setNamedMeta("twitter:description", metaDesc);
      setNamedMeta("twitter:image", absoluteUrl(product.image));

      // Breadcrumb: Home > Product > Category > Item
      const breadcrumb = document.querySelector(".breadcrumb");
      const breadcrumbCategory = breadcrumb?.querySelector(
        "[data-breadcrumb-category]",
      );
      const breadcrumbCurrent = breadcrumb?.querySelector(
        "[data-breadcrumb-current], :scope > span:last-child",
      );
      if (breadcrumbCategory) {
        breadcrumbCategory.textContent = product.category || "Bouquets";
        breadcrumbCategory.href = categoryProductHref(catSlug);
      }
      if (breadcrumbCurrent) breadcrumbCurrent.textContent = product.name;

      // Heading, price & stock
      const productHeading = document.querySelector(".detail-copy h1");
      const productPrice = document.querySelector(".detail-price .price");
      const comparePrice = document.querySelector(".detail-price .old-price");
      const discountBadge = document.querySelector(".detail-price .badge-light");
      if (productHeading) productHeading.textContent = product.name;
      if (productPrice) productPrice.textContent = formatBouquetPrice(product.price);
      const hasDiscount =
        Number(product.comparePrice) > Number(product.price || 0);
      if (comparePrice) {
        comparePrice.hidden = !hasDiscount;
        comparePrice.textContent = hasDiscount
          ? formatPKR(product.comparePrice)
          : "";
      }
      if (discountBadge) {
        discountBadge.hidden = false;
        discountBadge.textContent = hasDiscount
          ? `Save ${Math.round((1 - Number(product.price) / Number(product.comparePrice)) * 100)}%`
          : product.badge || "Handcrafted in Karachi";
      }

      const stockCard = document.querySelector(".stock-card");
      const stock = Number(product.stock || 0);
      if (stockCard) {
        stockCard.classList.toggle("out-of-stock", stock <= 0);
        const stockIcon = stockCard.querySelector(".material-symbols-outlined");
        const stockTitle = stockCard.querySelector("strong");
        const stockCopy = stockCard.querySelector(":scope > div > span");
        if (stockIcon) stockIcon.textContent = stock > 0 ? "local_florist" : "schedule";
        if (stockTitle) {
          stockTitle.textContent =
            stock > 0
              ? "Available for Same-Day Karachi Delivery"
              : "Made to Order (Pre-Book)";
        }
        if (stockCopy) {
          stockCopy.textContent =
            stock > 0
              ? `Order before ${STORE_BRAND.sameDayCutoff} for same-day delivery · ${stock} ready slots today`
              : "Message us on WhatsApp for next available delivery slot";
        }
      }

      document
        .querySelectorAll(
          ".site-header [data-whatsapp], .detail-primary-actions [data-whatsapp], .detail-mobile-bar [data-whatsapp]",
        )
        .forEach((link) => (link.dataset.item = product.name));
      document
        .querySelectorAll("[data-share-title]")
        .forEach((element) => (element.dataset.shareTitle = product.name));

      // Description panel
      const detailsPanel = document.querySelector(
        ".accordion-item:first-child .accordion-panel",
      );
      if (detailsPanel) {
        const richDescription = String(product.description || "");
        detailsPanel.innerHTML = /<[a-z][\s\S]*>/i.test(richDescription)
          ? sanitizeRichHtml(richDescription)
          : `<p>${contentEscape(richDescription || "Handcrafted to order by Karachi Bouquet.").replaceAll("\n", "<br>")}</p>`;
      }

      // Gallery images & thumbs
      const galleryList = [
        product.image && {
          url: product.image,
          alt: product.imageAlt || product.name,
        },
        ...(Array.isArray(product.gallery)
          ? product.gallery
          : String(product.gallery || "")
              .split(/\r?\n/)
              .filter(Boolean)
        )
          .filter((url) => url && url !== product.image)
          .map((url, idx) => ({
            url,
            alt: `${product.name} view ${idx + 2}`,
          })),
      ].filter(Boolean);

      const galleryStage = document.querySelector("[data-gallery-stage]");
      const galleryControls = document.querySelector("[data-gallery-controls]");
      const mainImage = document.querySelector("[data-gallery-main]");
      const thumbs = document.querySelector(".thumb-row");
      const applyGalleryMode = ({ ratio, fit }) => {
        if (!galleryStage) return;
        if (ratio) {
          galleryStage.dataset.galleryRatio = ratio;
          galleryControls?.querySelectorAll("[data-set-ratio]").forEach((btn) => {
            const active = btn.dataset.setRatio === ratio;
            btn.classList.toggle("active", active);
            btn.setAttribute("aria-pressed", String(active));
          });
        }
        if (fit) {
          galleryStage.dataset.galleryFit = fit;
          galleryControls?.querySelectorAll("[data-set-fit]").forEach((btn) => {
            const active = btn.dataset.setFit === fit;
            btn.classList.toggle("active", active);
            btn.setAttribute("aria-pressed", String(active));
          });
        }
      };

      const savedPrimaryMeta = Array.isArray(product.galleryMeta)
        ? product.galleryMeta.find((m) => m?.primary) || product.galleryMeta[0]
        : null;
      applyGalleryMode({
        ratio: savedPrimaryMeta?.ratio || "auto",
        fit: savedPrimaryMeta?.fit || "contain",
      });

      galleryControls?.addEventListener("click", (event) => {
        const ratioBtn = event.target.closest("[data-set-ratio]");
        if (ratioBtn) {
          applyGalleryMode({ ratio: ratioBtn.dataset.setRatio });
          return;
        }
        const fitBtn = event.target.closest("[data-set-fit]");
        if (fitBtn) {
          applyGalleryMode({ fit: fitBtn.dataset.setFit });
        }
      });

      if (mainImage && galleryList[0]) {
        mainImage.src = galleryList[0].url;
        mainImage.alt = galleryList[0].alt;
      }
      if (thumbs && galleryList.length) {
        thumbs.innerHTML = galleryList
          .map(
            (img, idx) =>
              `<button class="thumb ${idx ? "" : "active"}" type="button" data-gallery-thumb data-gallery-src="${contentEscape(img.url)}" data-gallery-alt="${contentEscape(img.alt)}" aria-pressed="${idx === 0 ? "true" : "false"}"><img src="${contentEscape(img.url)}" alt="${contentEscape(img.alt)}" width="240" height="240" loading="lazy" decoding="async"></button>`,
          )
          .join("");
        thumbs.hidden = galleryList.length < 2;
        thumbs.addEventListener("click", (event) => {
          const thumb = event.target.closest("[data-gallery-thumb]");
          if (!thumb || !mainImage) return;
          const nextSrc =
            thumb.dataset.gallerySrc ||
            thumb.querySelector("img")?.getAttribute("src");
          const nextAlt =
            thumb.dataset.galleryAlt ||
            thumb.querySelector("img")?.getAttribute("alt") ||
            product.name;
          if (!nextSrc) return;
          mainImage.setAttribute("src", nextSrc);
          mainImage.alt = nextAlt;
          thumbs.querySelectorAll("[data-gallery-thumb]").forEach((item) => {
            const active = item === thumb;
            item.classList.toggle("active", active);
            item.setAttribute("aria-pressed", String(active));
          });
        });
      }

      // Recommended bouquets
      const recommendRow = document.querySelector(".recommend-row");
      if (recommendRow) {
        const related = visibleProducts
          .filter((item) => item.id !== product.id)
          .sort((a, b) => {
            const aSame = (a.categorySlug || categorySlugFromName(a.category)) === catSlug ? 1 : 0;
            const bSame = (b.categorySlug || categorySlugFromName(b.category)) === catSlug ? 1 : 0;
            return bSame - aSame;
          })
          .slice(0, 4);
        recommendRow.innerHTML = related
          .map(
            (item) =>
              `<a class="mini-product" href="${productHref(item)}"><img src="${contentEscape(item.image)}" alt="${contentEscape(item.imageAlt || item.name)}" width="1080" height="1080" loading="lazy" decoding="async"><h3>${contentEscape(item.name)}</h3><span class="price">${formatBouquetPrice(item.price)}</span></a>`,
          )
          .join("");
        const recommendationCopy = recommendRow
          .closest("section")
          ?.querySelector(".section-heading p");
        if (recommendationCopy) {
          recommendationCopy.textContent = `More handcrafted gifts from ${product.category || STORE_BRAND.name}`;
        }
      }

      // Wishlist button (when Supabase configured)
      const favorite = document.querySelector(".favorite");
      if (favorite) {
        if (!window.KarachiBouquetDB?.configured) {
          favorite.remove();
        } else {
          favorite.dataset.wishlist = product.id;
          favorite.addEventListener("click", async () => {
            const session = await window.KarachiBouquetDB.session();
            if (!session) {
              location.href = `/auth?next=product&category=${encodeURIComponent(catSlug)}&slug=${encodeURIComponent(product.slug)}`;
              return;
            }
            const { error } = await window.KarachiBouquetDB.client
              .from("wishlists")
              .upsert({ user_id: session.user.id, product_id: product.id });
            showToast(error ? error.message : "Saved to your wishlist.");
          });
        }
      }

      // Structured WhatsApp Order Form
      const orderForm = document.querySelector("[data-structured-order]");
      if (orderForm) {
        const optionsHost = orderForm.querySelector("[data-order-options]");
        const breakdownHost = orderForm.querySelector("[data-cash-breakdown]");
        const areaSelect = orderForm.elements.deliveryArea;
        const paymentSelect = orderForm.elements.payment;
        const dateInput = orderForm.elements.deliveryDate;
        const quantityInput = orderForm.elements.quantity;
        const submitButton = orderForm.querySelector("[data-submit-whatsapp-order]");
        const copyFallback = orderForm.querySelector("[data-copy-order]");
        const statusNode = orderForm.querySelector("[data-order-status]");

        // Populate Karachi delivery areas
        if (areaSelect && areaSelect.options.length <= 1) {
          areaSelect.innerHTML = [
            '<option value="">Select Karachi Delivery Area</option>',
            ...KARACHI_DELIVERY_AREAS.map(
              (area) =>
                `<option value="${contentEscape(area.id)}">${contentEscape(area.label)} — ${formatPKR(area.fee)} (${contentEscape(area.eta)})</option>`,
            ),
          ].join("");
        }

        // Populate payment methods
        if (paymentSelect && paymentSelect.options.length <= 1) {
          paymentSelect.innerHTML = [
            '<option value="">Select Payment Method</option>',
            ...PAYMENT_METHODS.map(
              (method) =>
                `<option value="${contentEscape(method)}">${contentEscape(method)}</option>`,
            ),
          ].join("");
        }

        const checkoutPaymentInfo = orderForm.querySelector("[data-checkout-payment-info]");
        const renderCheckoutPaymentInfo = () => {
          if (!checkoutPaymentInfo || !paymentSelect) return;
          const val = (paymentSelect.value || "").toLowerCase();
          const accounts = getPaymentAccounts();
          if (val.includes("meezan") || val.includes("bank transfer") || val.includes("ibft")) {
            const acc = accounts.meezanBank;
            checkoutPaymentInfo.hidden = false;
            checkoutPaymentInfo.innerHTML = `<img src="${contentEscape(acc.logo)}" alt="${contentEscape(acc.logoAlt)}" class="h-8 w-auto object-contain" width="364" height="113" /><div><strong>${contentEscape(acc.accountTitle)}</strong><span>Acc: <b class="tabular-nums">${contentEscape(acc.accountNumber)}</b> · IBAN: <b class="tabular-nums">${contentEscape(acc.iban)}</b></span></div>`;
          } else if (val.includes("jazzcash")) {
            const acc = accounts.jazzcash;
            checkoutPaymentInfo.hidden = false;
            checkoutPaymentInfo.innerHTML = `<img src="${contentEscape(acc.logo)}" alt="${contentEscape(acc.logoAlt)}" class="h-8 w-auto object-contain" width="170" height="140" /><div><strong>${contentEscape(acc.accountTitle)}</strong><span>JazzCash No.: <b class="tabular-nums">${contentEscape(acc.accountNumber)}</b></span></div>`;
          } else if (val.includes("easypaisa")) {
            const acc = accounts.easypaisa;
            checkoutPaymentInfo.hidden = false;
            checkoutPaymentInfo.innerHTML = `<img src="${contentEscape(acc.logo)}" alt="${contentEscape(acc.logoAlt)}" class="h-8 w-auto object-contain" width="608" height="134" /><div><strong>${contentEscape(acc.accountTitle)}</strong><span>EasyPaisa No.: <b class="tabular-nums">${contentEscape(acc.accountNumber)}</b></span></div>`;
          } else {
            checkoutPaymentInfo.hidden = true;
            checkoutPaymentInfo.innerHTML = "";
          }
        };
        paymentSelect?.addEventListener("change", renderCheckoutPaymentInfo);
        renderCheckoutPaymentInfo();

        // Default delivery date to today
        if (dateInput && !dateInput.value) {
          const today = new Date().toISOString().slice(0, 10);
          dateInput.min = today;
          dateInput.value = today;
        }

        const selected = {};
        let lastMessage = "";
        const options = productOptions(product);

        // Pre-select first value for each option so customer immediately sees live PKR calculation
        options.forEach((opt) => {
          if (opt.values.length) selected[opt.name] = opt.values[0];
        });

        optionsHost.innerHTML = options
          .map(
            (option) => `
          <fieldset class="order-option" data-option-name="${contentEscape(option.name)}">
            <legend>${contentEscape(option.name)}${option.required ? " *" : ""}</legend>
            <div>${option.values
              .map(
                (value, index) =>
                  `<button type="button" aria-pressed="${index === 0 ? "true" : "false"}" data-option-value="${contentEscape(value)}">${contentEscape(value)}</button>`,
              )
              .join("")}</div>
            <small data-option-error></small>
          </fieldset>`,
          )
          .join("");

        const stockLimitEl = orderForm.querySelector("[data-stock-limit]");
        if (stockLimitEl) {
          stockLimitEl.textContent = `${Math.max(1, Number(product.stock || 10))} available today`;
        }
        quantityInput.max = String(Math.max(1, Number(product.stock || 20)));

        const customerValues = () => ({
          name: orderForm.elements.name?.value || "",
          mobile: orderForm.elements.mobile?.value || "",
          deliveryArea: orderForm.elements.deliveryArea?.value || "",
          deliveryDate: orderForm.elements.deliveryDate?.value || "",
          deliverySlot: orderForm.elements.deliverySlot?.value || "",
          address: orderForm.elements.address?.value || "",
          giftMessage: orderForm.elements.giftMessage?.value || "",
          note: orderForm.elements.note?.value || "",
          payment: orderForm.elements.payment?.value || "",
        });

        const currentQuote = () =>
          calculateOrder({
            product,
            quantity: Number(quantityInput.value || 1),
            selections: selected,
            deliveryArea: customerValues().deliveryArea,
            settings: globalSettings,
            offer: productOffer(product),
          });

        const renderQuote = () => {
          const quote = currentQuote();
          quantityInput.value = String(quote.quantity);
          if (productPrice) {
            productPrice.textContent = formatPKR(quote.unitPrice);
          }
          const activeDiscount =
            Number(product.comparePrice) > Number(quote.unitPrice || 0);
          if (comparePrice) {
            comparePrice.hidden = !activeDiscount;
            comparePrice.textContent = activeDiscount
              ? formatPKR(product.comparePrice)
              : "";
          }
          if (discountBadge) {
            discountBadge.hidden = false;
            discountBadge.textContent = activeDiscount
              ? `Save ${Math.round((1 - Number(quote.unitPrice) / Number(product.comparePrice)) * 100)}%`
              : product.badge || "Handcrafted in Karachi";
          }
          if (breakdownHost) {
            if (quote.cashBreakdown) {
              breakdownHost.hidden = false;
              breakdownHost.innerHTML = `<span class="material-symbols-outlined">payments</span><div><strong>PKR Cash Breakdown:</strong> ${quote.cashBreakdown.noteCount} × PKR ${quote.cashBreakdown.denomination.toLocaleString("en-PK")} = <b>${formatPKR(quote.cashBreakdown.cashTotal)}</b> cash inside + <b>${formatPKR(quote.cashBreakdown.craftingFee)}</b> fresh florals &amp; luxury wrapping.</div>`;
            } else {
              breakdownHost.hidden = true;
            }
          }
          const subtotalEl = orderForm.querySelector("[data-order-subtotal]");
          const discountRow = orderForm.querySelector("[data-discount-row]");
          const discountEl = orderForm.querySelector("[data-order-discount]");
          const deliveryEl = orderForm.querySelector("[data-order-delivery]");
          const totalEl = orderForm.querySelector("[data-order-total]");

          if (subtotalEl) subtotalEl.textContent = formatPKR(quote.subtotal);
          if (discountRow && discountEl) {
            discountRow.hidden = !(quote.discount > 0);
            discountEl.textContent = `-${formatPKR(quote.discount)}`;
          }
          if (deliveryEl) {
            deliveryEl.textContent = quote.delivery.known
              ? quote.delivery.amount === 0
                ? "Free (Karachi)"
                : formatPKR(quote.delivery.amount)
              : "Select Karachi area";
          }
          if (totalEl) totalEl.textContent = formatPKR(quote.payable);
        };

        const clearErrors = () => {
          orderForm
            .querySelectorAll("[data-error], [data-option-error]")
            .forEach((node) => (node.textContent = ""));
          orderForm
            .querySelectorAll(".has-error")
            .forEach((node) => node.classList.remove("has-error"));
          statusNode.textContent = "";
        };

        const showErrors = (errors) => {
          clearErrors();
          Object.entries(errors).forEach(([key, msg]) => {
            if (key.startsWith("option:")) {
              const name = key.slice(7);
              const fieldset = [
                ...orderForm.querySelectorAll("[data-option-name]"),
              ].find((node) => node.dataset.optionName === name);
              if (fieldset) {
                fieldset.classList.add("has-error");
                fieldset.querySelector("[data-option-error]").textContent = msg;
              }
            } else {
              const field = orderForm.elements[key];
              if (field) field.classList.add("has-error");
              const errorEl = orderForm.querySelector(`[data-error="${key}"]`);
              if (errorEl) errorEl.textContent = msg;
            }
          });
          statusNode.textContent =
            "Please complete the highlighted Karachi delivery & order details.";
          orderForm
            .querySelector(".has-error, [data-error]:not(:empty)")
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
        };

        optionsHost.addEventListener("click", (event) => {
          const button = event.target.closest("[data-option-value]");
          if (!button) return;
          const fieldset = button.closest("[data-option-name]");
          fieldset
            .querySelectorAll("[data-option-value]")
            .forEach((choice) =>
              choice.setAttribute("aria-pressed", String(choice === button)),
            );
          selected[fieldset.dataset.optionName] = button.dataset.optionValue;
          fieldset.classList.remove("has-error");
          fieldset.querySelector("[data-option-error]").textContent = "";
          window.KarachiBouquetDB?.track(
            "select_variant",
            { product_id: product.id, option: fieldset.dataset.optionName },
            "product",
            product.id,
          ).catch(() => {});
          renderQuote();
        });

        orderForm
          .querySelector("[data-quantity-minus]")
          ?.addEventListener("click", () => {
            quantityInput.value = String(
              Math.max(1, Number(quantityInput.value || 1) - 1),
            );
            renderQuote();
          });
        orderForm
          .querySelector("[data-quantity-plus]")
          ?.addEventListener("click", () => {
            quantityInput.value = String(
              Math.min(
                Number(quantityInput.max || 20),
                Number(quantityInput.value || 1) + 1,
              ),
            );
            renderQuote();
          });
        quantityInput?.addEventListener("change", renderQuote);
        areaSelect?.addEventListener("change", renderQuote);
        document
          .querySelector("[data-mobile-order]")
          ?.addEventListener("click", () =>
            orderForm.scrollIntoView({ behavior: "smooth", block: "start" }),
          );

        orderForm.addEventListener("submit", (event) => {
          event.preventDefault();
          const values = customerValues();
          const errors = validateOrder({
            product,
            quantity: Number(quantityInput.value),
            selections: selected,
            customer: values,
          });
          if (Object.keys(errors).length) {
            showErrors(errors);
            return;
          }
          clearErrors();
          const number = configuredWhatsApp(globalSettings, SITE_CONFIG.whatsapp);
          if (!number) {
            statusNode.textContent =
              "Store WhatsApp number is not configured yet.";
            return;
          }
          const quote = currentQuote();
          const id = createOrderId();
          lastMessage = buildOrderMessage({
            id,
            quote,
            customer: values,
            productUrl: canonicalUrl,
          });
          window.KarachiBouquetDB?.track(
            "open_whatsapp_order",
            {
              product_id: product.id,
              quantity: quote.quantity,
              order_id: id,
              total_pkr: quote.payable,
            },
            "product",
            product.id,
          ).catch(() => {});
          window.open(
            `https://wa.me/${number}?text=${encodeURIComponent(lastMessage)}`,
            "_blank",
            "noopener,noreferrer",
          );
          copyFallback.hidden = false;
          statusNode.textContent = `Order ${id} prepared (${formatPKR(quote.payable)}). WhatsApp opened — you can also copy the order message below.`;
        });

        copyFallback?.addEventListener("click", async () => {
          if (!lastMessage) return;
          try {
            await navigator.clipboard.writeText(lastMessage);
            showToast("WhatsApp order message copied.");
          } catch {
            statusNode.textContent = "Copy the order details manually.";
          }
        });

        renderQuote();
      }

      // Dynamic Product JSON-LD in PKR
      const schemaNodes = [
        ...document.querySelectorAll('script[type="application/ld+json"]'),
      ];
      const schemaNode =
        document.querySelector("[data-seo-schema]") || schemaNodes[0];
      schemaNodes
        .filter((node) => node !== schemaNode)
        .forEach((node) => node.remove());
      if (schemaNode) {
        schemaNode.dataset.seoSchema = "product";
        schemaNode.textContent = JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Product",
              name: product.name,
              image: [absoluteUrl(product.image)],
              description: richTextToPlain(product.description),
              sku: product.sku,
              category: product.category,
              brand: {
                "@type": "Brand",
                name: SITE_CONFIG.name,
              },
              offers: {
                "@type": "Offer",
                priceCurrency: SITE_CONFIG.currency,
                price: Number(product.price),
                availability:
                  Number(product.stock) > 0
                    ? "https://schema.org/InStock"
                    : "https://schema.org/OutOfStock",
                itemCondition: "https://schema.org/NewCondition",
                url: canonicalUrl,
                seller: {
                  "@type": "LocalBusiness",
                  "@id": `${SITE_CONFIG.url}/#localbusiness`,
                  name: SITE_CONFIG.name,
                  url: SITE_CONFIG.url,
                },
              },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: `${SITE_CONFIG.url}/`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Product",
                  item: absoluteUrl("/product"),
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: product.category,
                  item: absoluteUrl(categoryProductHref(catSlug)),
                },
                { "@type": "ListItem", position: 4, name: product.name },
              ],
            },
          ],
        });
      }

      // Promo banner if active
      const details = offerDetails(product);
      if (details.offer && !document.querySelector(".managed-offer-card")) {
        const offerCard = document.createElement("div");
        offerCard.className = "managed-offer-card";
        offerCard.innerHTML = `<strong>${contentEscape(details.offer.title)}</strong><span>${details.offer.code ? `Use code ${contentEscape(details.offer.code)} · ` : ""}${details.mode === "free" ? "Free Karachi delivery" : "Special seasonal offer"}</span>`;
        document.querySelector(".detail-primary-actions")?.before(offerCard);
      }

      // Reviews (Supabase or local preview)
      if (
        (window.KarachiBouquetDB?.configured || isLocalPreview) &&
        !document.querySelector(".product-reviews")
      ) {
        const reviewSection = document.createElement("section");
        reviewSection.className = "container section product-reviews";
        reviewSection.innerHTML =
          '<div><span class="eyebrow">Karachi customer feedback</span><h2>Customer Reviews</h2></div><div data-review-list><p>No reviews yet — be the first to review this bouquet.</p></div><form data-review-form><div class="form-row"><label>Rating<select class="field" name="rating"><option value="5">5 — Excellent</option><option value="4">4 — Good</option><option value="3">3 — Average</option><option value="2">2 — Fair</option><option value="1">1 — Poor</option></select></label><label>Review title<input class="field" name="title" maxlength="80" placeholder="e.g. Crisp notes & on-time DHA delivery"></label></div><label>Your review<textarea class="field" name="body" rows="4" required maxlength="600" placeholder="Share how the bouquet looked and arrived..."></textarea></label><button class="btn btn-primary" type="submit">Submit Review</button><small>Reviews appear after studio verification.</small></form>';
        document.querySelector(".product-detail")?.after(reviewSection);

        if (window.KarachiBouquetDB?.configured) {
          window.KarachiBouquetDB.client
            .from("product_reviews")
            .select("*")
            .eq("product_id", product.id)
            .eq("approved", true)
            .then(({ data }) => {
              reviewSection.querySelector("[data-review-list]").innerHTML =
                data?.length
                  ? data
                      .map(
                        (review) =>
                          `<article class="review-item"><strong>${"★".repeat(review.rating)} ${contentEscape(review.title || "")}</strong><p>${contentEscape(review.body || "")}</p></article>`,
                      )
                      .join("")
                  : "<p>No approved reviews yet.</p>";
            });
          reviewSection
            .querySelector("[data-review-form]")
            .addEventListener("submit", async (event) => {
              event.preventDefault();
              const session = await window.KarachiBouquetDB.session();
              if (!session) {
                location.href = `/auth?next=product&category=${encodeURIComponent(catSlug)}&slug=${encodeURIComponent(product.slug)}`;
                return;
              }
              const values = new FormData(event.currentTarget);
              const { error } = await window.KarachiBouquetDB.client
                .from("product_reviews")
                .upsert({
                  product_id: product.id,
                  user_id: session.user.id,
                  rating: Number(values.get("rating")),
                  title: values.get("title"),
                  body: values.get("body"),
                  approved: false,
                });
              showToast(
                error ? error.message : "Review submitted for approval.",
              );
              if (!error) event.currentTarget.reset();
            });
        } else {
          const key = `kb_local_reviews_${product.id}`;
          const localReviews = JSON.parse(localStorage.getItem(key) || "[]");
          if (localReviews.length) {
            reviewSection.querySelector("[data-review-list]").innerHTML =
              localReviews
                .map(
                  (review) =>
                    `<article class="review-item"><strong>${"★".repeat(review.rating)} ${contentEscape(review.title || "")}</strong><p>${contentEscape(review.body)}</p><small>Pending verification</small></article>`,
                )
                .join("");
          }
          reviewSection
            .querySelector("[data-review-form]")
            .addEventListener("submit", (event) => {
              event.preventDefault();
              const values = new FormData(event.currentTarget);
              localReviews.push({
                id: crypto.randomUUID(),
                rating: Number(values.get("rating")),
                title: values.get("title"),
                body: values.get("body"),
                approved: false,
              });
              localStorage.setItem(key, JSON.stringify(localReviews));
              const queue = JSON.parse(
                localStorage.getItem(STORAGE_KEYS.reviews) || "[]",
              );
              queue.push({
                ...localReviews.at(-1),
                product_id: product.id,
                product_name: product.name,
              });
              localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(queue));
              showToast("Review submitted for verification.");
              event.currentTarget.reset();
            });
        }
      }
    }
  }

  // Active nav highlight
  document.querySelectorAll("[data-page-link]").forEach((link) => {
    if (link.dataset.pageLink === page) link.classList.add("active");
  });

  // Account button in nav
  let currentSession = null;
  try {
    currentSession = JSON.parse(localStorage.getItem(STORAGE_KEYS.session));
  } catch {}
  const accountHref =
    currentSession && ["admin", "super_admin"].includes(currentSession.role)
      ? "/admin"
      : "/auth";
  const navActions = document.querySelector(".nav-actions");
  if (navActions && !navActions.querySelector("[data-account-link]")) {
    const accountLink = document.createElement("a");
    accountLink.className = "account-link";
    accountLink.dataset.accountLink = "";
    accountLink.href = accountHref;
    accountLink.setAttribute(
      "aria-label",
      currentSession ? "Open account" : "Sign in or create account",
    );
    accountLink.innerHTML = `<span class="material-symbols-outlined">${currentSession ? "account_circle" : "login"}</span>`;
    navActions.appendChild(accountLink);
  }
  const mobileNav = document.querySelector("[data-mobile-panel] nav");
  if (mobileNav && !mobileNav.querySelector("[data-account-link]")) {
    const mobileAccount = document.createElement("a");
    mobileAccount.dataset.accountLink = "";
    mobileAccount.href = accountHref;
    mobileAccount.textContent =
      currentSession && ["admin", "super_admin"].includes(currentSession.role)
        ? "Admin Dashboard"
        : currentSession
          ? "My Account"
          : "Sign in / Create account";
    mobileNav.insertBefore(mobileAccount, mobileNav.lastElementChild);
  }

  // WhatsApp direct links
  document.querySelectorAll("[data-whatsapp]").forEach((link) => {
    const item = link.dataset.item || "Karachi Bouquet custom order";
    const customMessage = link.dataset.whatsappMessage;
    link.setAttribute(
      "href",
      whatsappUrl(
        customMessage ||
          `Assalam-o-Alaikum Karachi Bouquet! I would like to inquire about ${item}. Please share pricing & same-day Karachi delivery details.`,
      ),
    );
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noreferrer");
  });

  // Mobile drawer menu
  const menuButton = document.querySelector("[data-menu-button]");
  const mobilePanel = document.querySelector("[data-mobile-panel]");
  if (menuButton && mobilePanel) {
    const setMenuOpen = (isOpen) => {
      mobilePanel.classList.toggle("open", isOpen);
      document.body.classList.toggle("menu-open", isOpen);
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.querySelector(".material-symbols-outlined").textContent = isOpen
        ? "close"
        : "menu";
    };
    const closeButton = document.createElement("button");
    closeButton.className = "mobile-panel-close";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close menu");
    closeButton.innerHTML =
      '<span class="material-symbols-outlined">close</span>';
    mobilePanel.prepend(closeButton);
    menuButton.addEventListener("click", () =>
      setMenuOpen(!mobilePanel.classList.contains("open")),
    );
    closeButton.addEventListener("click", () => setMenuOpen(false));
    mobilePanel
      .querySelectorAll("a")
      .forEach((link) =>
        link.addEventListener("click", () => setMenuOpen(false)),
      );
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobilePanel.classList.contains("open")) {
        setMenuOpen(false);
        menuButton.focus();
      }
    });
  }

  // Accordions & FAQs
  document.querySelectorAll("[data-accordion-trigger]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest("[data-accordion-item]");
      item.classList.toggle("open");
      const icon = trigger.querySelector(".material-symbols-outlined");
      if (icon) {
        icon.textContent = item.classList.contains("open")
          ? "expand_less"
          : "expand_more";
      }
    });
  });

  document.querySelectorAll("[data-faq-trigger]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".faq-item");
      item.classList.toggle("open");
      const icon = trigger.querySelector(".material-symbols-outlined");
      if (icon) {
        icon.textContent = item.classList.contains("open") ? "remove" : "add";
      }
    });
  });

  // Fallback gallery thumbnail switcher for any static gallery outside product route
  document.addEventListener("click", (event) => {
    const thumb = event.target.closest("[data-gallery-thumb]");
    if (!thumb || thumb.dataset.gallerySrc) return;
    const main = document.querySelector("[data-gallery-main]");
    const image = thumb.querySelector("img");
    if (!main || !image) return;
    main.setAttribute("src", image.getAttribute("src") || image.src);
    main.alt = image.alt;
    document
      .querySelectorAll("[data-gallery-thumb]")
      .forEach((item) => item.classList.remove("active"));
    thumb.classList.add("active");
  });

  // Contact form -> WhatsApp
  document.querySelectorAll("[data-contact-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const message = [
        `Assalam-o-Alaikum ${STORE_BRAND.name}!`,
        `Name: ${data.get("name")}`,
        `Phone / WhatsApp: ${data.get("phone")}`,
        `Email: ${data.get("email") || "Not provided"}`,
        `Topic: ${data.get("topic")}`,
        `Message: ${data.get("message")}`,
      ].join("\n");
      window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
      showToast("Your message is ready in WhatsApp.");
    });
  });

  // Share buttons & popovers
  document.querySelectorAll("[data-copy-link]").forEach((button) => {
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast("Link copied.");
      } catch {
        showToast("Copy the link from your browser address bar.");
      }
    });
  });

  document.querySelectorAll("[data-share-platform]").forEach((button) => {
    button.addEventListener("click", async () => {
      const platform = button.dataset.sharePlatform;
      const container = button.closest("[data-share-title]");
      const title = container?.dataset.shareTitle || document.title;
      const url = window.location.href;
      const encodedUrl = encodeURIComponent(url);
      const encodedText = encodeURIComponent(`${title} — ${url}`);
      if (platform === "facebook") {
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
          "_blank",
          "noopener,noreferrer,width=720,height=560",
        );
      } else if (platform === "whatsapp") {
        window.open(
          `https://wa.me/?text=${encodedText}`,
          "_blank",
          "noopener,noreferrer",
        );
      } else if (platform === "instagram") {
        try {
          await navigator.clipboard.writeText(url);
          showToast("Link copied for your Instagram story or DM.");
        } catch {
          showToast("Copy this page link and share it on Instagram.");
        }
        window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
      } else if (platform === "native" && navigator.share) {
        try {
          await navigator.share({ title, text: title, url });
        } catch (error) {
          if (error.name !== "AbortError") {
            showToast("Sharing is not available in this browser.");
          }
        }
      } else {
        try {
          await navigator.clipboard.writeText(url);
          showToast("Link copied.");
        } catch {
          showToast("Copy the link from your browser address bar.");
        }
      }
    });
  });

  document.querySelectorAll("[data-share-menu]").forEach((menu) => {
    const toggle = menu.querySelector("[data-share-toggle]");
    const popover = menu.querySelector("[data-share-popover]");
    if (!toggle || !popover) return;
    toggle.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = popover.hidden;
      document
        .querySelectorAll("[data-share-popover]")
        .forEach((item) => (item.hidden = true));
      document
        .querySelectorAll("[data-share-toggle]")
        .forEach((item) => item.setAttribute("aria-expanded", "false"));
      popover.hidden = !willOpen;
      toggle.setAttribute("aria-expanded", String(willOpen));
    });
    popover.addEventListener("click", (event) => event.stopPropagation());
  });
  document.addEventListener("click", () => {
    document
      .querySelectorAll("[data-share-popover]")
      .forEach((item) => (item.hidden = true));
    document
      .querySelectorAll("[data-share-toggle]")
      .forEach((item) => item.setAttribute("aria-expanded", "false"));
  });

  // Hero slider
  document.querySelectorAll("[data-hero-slider]").forEach((slider) => {
    const slides = [...slider.querySelectorAll(".hero-slide")];
    const dots = [...slider.querySelectorAll("[data-hero-dot]")];
    if (slides.length < 2) return;
    let current = Math.max(
      0,
      slides.findIndex((slide) => slide.classList.contains("active")),
    );
    let timer = null;
    let paused = false;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const showSlide = (index) => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, pos) =>
        slide.classList.toggle("active", pos === current),
      );
      dots.forEach((dot, pos) => {
        dot.classList.toggle("active", pos === current);
        dot.setAttribute("aria-current", pos === current ? "true" : "false");
      });
    };
    const stop = () => {
      window.clearTimeout(timer);
      timer = null;
    };
    const schedule = () => {
      stop();
      if (paused || reduceMotion.matches || document.hidden) return;
      timer = window.setTimeout(() => {
        showSlide(current + 1);
        schedule();
      }, 4800);
    };
    dots.forEach((dot, index) =>
      dot.addEventListener("click", () => {
        showSlide(index);
        schedule();
      }),
    );
    slider.addEventListener("mouseenter", () => {
      paused = true;
      stop();
    });
    slider.addEventListener("mouseleave", () => {
      paused = false;
      schedule();
    });
    document.addEventListener("visibilitychange", schedule);
    showSlide(current);
    schedule();
  });

  // Payment detail copy & receipt submission
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        showToast("Payment detail copied.");
      } catch {
        showToast("Please select and copy this detail manually.");
      }
    });
  });

  document.querySelectorAll("[data-payment-slip]").forEach((form) => {
    const input = form.querySelector("[data-slip-file]");
    const name = form.querySelector("[data-slip-name]");
    input?.addEventListener("change", () => {
      const file = input.files?.[0];
      name.textContent = file ? file.name : "No file selected";
    });
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const file = input.files?.[0];
      if (!file) return;
      if (file.size > 10 * 1024 * 1024) {
        showToast("Please select a file smaller than 10 MB.");
        return;
      }
      const message = `${STORE_BRAND.name} Payment Receipt\nCustomer: ${data.get("customer")}\nAmount: PKR ${Number(data.get("amount") || 0).toLocaleString("en-PK")}\nMethod: ${data.get("method")}`;
      if (window.KarachiBouquetDB?.configured) {
        try {
          const session = await window.KarachiBouquetDB.session();
          if (session) {
            const path = `${session.user.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-z0-9.]+/gi, "-")}`;
            await window.KarachiBouquetDB.upload("payment-slips", file, path);
            await window.KarachiBouquetDB.save("payment_confirmations", {
              customer_id: session.user.id,
              customer_name: data.get("customer"),
              amount: Number(data.get("amount")),
              method: data.get("method"),
              slip_path: path,
              status: "pending_verification",
            });
            showToast("Payment slip securely submitted for verification.");
            form.reset();
            name.textContent = "No file selected";
            return;
          }
        } catch (error) {
          showToast(
            error.message || "Secure upload failed; opening WhatsApp instead.",
          );
        }
      }
      window.open(
        whatsappUrl(`${message}\nI will attach the payment screenshot here.`),
        "_blank",
        "noopener,noreferrer",
      );
      showToast(
        "WhatsApp opened — please attach your payment screenshot before sending.",
      );
    });
  });

  // Analytics click tracking
  document.addEventListener("click", (event) => {
    const whatsapp = event.target.closest("[data-whatsapp]");
    const share = event.target.closest("[data-share-platform]");
    if (whatsapp) {
      window.KarachiBouquetDB?.track(
        "whatsapp_order_click",
        { label: whatsapp.dataset.item || whatsapp.textContent.trim() },
        "page",
        location.pathname,
      ).catch(() => {});
    }
    if (share) {
      window.KarachiBouquetDB?.track(
        "share_click",
        { platform: share.dataset.sharePlatform },
        "page",
        location.pathname,
      ).catch(() => {});
    }
  });
});
