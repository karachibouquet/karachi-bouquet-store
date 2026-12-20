import { DEFAULT_CATEGORIES, categorySlugFromName } from "./catalog.js";
import { DEFAULT_BLOGS } from "./blog-catalog.js";
import { formatPKR } from "./store-config.js";

const SYNONYMS = {
  "50": ["50", "pkr 50", "50 rupees", "currency", "money", "eidi"],
  "50rs": ["50", "pkr 50", "50 rupees", "money", "currency"],
  rs50: ["50", "pkr 50", "50 rupees", "money", "currency"],
  "100": ["100", "pkr 100", "100 rupees", "currency", "money"],
  "500": ["500", "pkr 500", "500 rupees", "currency", "money"],
  "1000": ["1000", "1,000", "pkr 1,000", "1000 rupees", "currency", "money"],
  "5000": ["5000", "5,000", "pkr 5,000", "5000 rupees", "currency", "money"],
  rupee: ["money", "currency", "cash", "banknotes", "pkr", "notes"],
  rupees: ["money", "currency", "cash", "banknotes", "pkr", "notes"],
  rs: ["money", "currency", "pkr", "notes"],
  pkr: ["money", "currency", "cash", "notes", "pkr"],
  money: ["money", "currency", "cash", "banknotes", "notes"],
  currency: ["currency", "money", "cash", "banknotes", "notes"],
  cash: ["cash", "money", "currency", "banknotes", "cod"],
  note: ["notes", "banknotes", "money", "currency", "pkr"],
  notes: ["notes", "banknotes", "money", "currency", "pkr"],
  banknote: ["banknotes", "notes", "money", "currency", "glue"],
  banknotes: ["banknotes", "notes", "money", "currency", "glue"],
  eidi: ["eidi", "money", "50", "100", "500", "eid"],
  choc: ["chocolate", "ferrero", "truffle", "bars"],
  choco: ["chocolate", "ferrero", "truffle", "bars"],
  chocolate: ["chocolate", "ferrero", "truffle", "bars"],
  chocolates: ["chocolate", "ferrero", "truffle", "bars"],
  ferrero: ["ferrero", "rocher", "chocolate", "truffle"],
  rocher: ["ferrero", "rocher", "chocolate"],
  snack: ["snack", "crisps", "popcorn", "treats", "gourmet"],
  snacks: ["snack", "crisps", "popcorn", "treats", "gourmet"],
  chips: ["snack", "crisps", "treats"],
  crisps: ["snack", "crisps", "treats"],
  pay: ["payment", "cod", "ibft", "bank", "transfer", "jazzcash", "easypaisa"],
  payment: ["payment", "cod", "ibft", "bank", "transfer", "jazzcash", "easypaisa", "sadapay"],
  payments: ["payment", "cod", "ibft", "bank", "transfer", "jazzcash", "easypaisa", "sadapay"],
  cod: ["cod", "cash on delivery", "payment", "karachi"],
  bank: ["bank", "ibft", "meezan", "hbl", "transfer", "payment"],
  ibft: ["ibft", "bank", "transfer", "payment"],
  jazzcash: ["jazzcash", "wallet", "payment", "transfer"],
  easypaisa: ["easypaisa", "wallet", "payment", "transfer"],
  sadapay: ["sadapay", "nayapay", "wallet", "payment"],
  deliver: ["delivery", "shipping", "same-day", "dispatch", "karachi"],
  delivery: ["delivery", "shipping", "same-day", "dispatch", "karachi", "dha", "clifton"],
  ship: ["shipping", "delivery", "dispatch", "same-day"],
  shipping: ["shipping", "delivery", "dispatch", "same-day"],
  dispatch: ["dispatch", "same-day", "delivery", "6:00 pm"],
  midnight: ["midnight", "delivery", "slot", "surprise"],
  dha: ["dha", "clifton", "delivery", "karachi"],
  clifton: ["clifton", "dha", "delivery", "karachi"],
  gulshan: ["gulshan", "johar", "delivery", "karachi"],
  pechs: ["pechs", "bahadurabad", "delivery", "karachi"],
  glue: ["glue", "banknotes", "zero glue", "sleeves", "faq"],
  damage: ["damage", "glue", "banknotes", "faq"],
  faq: ["faq", "faqs", "question", "help", "payment", "delivery", "glue"],
  faqs: ["faq", "faqs", "question", "help"],
  gift: ["gift", "hamper", "custom", "occasion", "card"],
  hamper: ["hamper", "custom", "gift", "eid", "wedding"],
  wedding: ["wedding", "nikah", "mehndi", "custom", "money"],
  nikah: ["nikah", "wedding", "money", "custom"],
  eid: ["eid", "eidi", "hamper", "custom", "money"],
  birthday: ["birthday", "chocolate", "snack", "money", "gift"],
  contact: ["contact", "whatsapp", "order", "phone", "custom"],
  whatsapp: ["whatsapp", "contact", "order", "chat"],
  return: ["return", "replacement", "cancel", "refund", "policy"],
  refund: ["return", "replacement", "cancel", "refund", "policy"],
  blog: ["blog", "guide", "guides", "ideas", "tips"],
};

const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>'"]/g,
    (ch) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '"': "&quot;",
      })[ch],
  );

function normalizeText(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/,/g, "")
    .replace(/[^a-z0-9\s-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(str) {
  return normalizeText(str).split(" ").filter(Boolean);
}

function levenshtein(a, b, maxDist = 2) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array(b.length + 1);
  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (curr[j] < rowMin) rowMin = curr[j];
    }
    if (rowMin > maxDist) return maxDist + 1;
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

function expandTokens(rawTokens) {
  const expanded = new Set(rawTokens);
  for (const token of rawTokens) {
    if (SYNONYMS[token]) {
      SYNONYMS[token].forEach((syn) => {
        tokenize(syn).forEach((part) => expanded.add(part));
      });
    }
    // Also expand prefix hits on synonym keys (e.g., "paym" -> payment)
    if (token.length >= 3) {
      for (const key of Object.keys(SYNONYMS)) {
        if (key.startsWith(token) && key !== token) {
          SYNONYMS[key].forEach((syn) => {
            tokenize(syn).forEach((part) => expanded.add(part));
          });
        }
      }
    }
  }
  return [...expanded];
}

function buildSearchIndex(products = [], productHref) {
  const items = [];

  // 1. Products (nested /product/<category-slug>/<item-slug>)
  products.forEach((product) => {
    const catSlug =
      product.categorySlug || categorySlugFromName(product.category) || "money-bouquets";
    const url = productHref(product);
    const denoms = Array.isArray(product.denominations) ? product.denominations : [];
    const denomText = denoms.length
      ? `PKR ${denoms.map((d) => d.toLocaleString("en-PK")).join(" · ")} notes`
      : product.category;
    const denomKeywords = denoms.flatMap((d) => [
      String(d),
      `pkr ${d}`,
      `${d} rupees`,
      `${d} rs`,
      `${d} notes`,
    ]);

    items.push({
      id: `prod-${product.slug || product.id}`,
      type: "Product",
      group: "Products",
      title: product.name,
      subtitle: denomText,
      price: formatPKR(product.price),
      url,
      recommended: Boolean(product.featured),
      priority: product.featured ? 12 : 6,
      searchText: normalizeText(
        [
          product.name,
          product.category,
          catSlug.replace(/-/g, " "),
          product.badge,
          product.sku,
          catSlug === "money-bouquets" ? "currency cash notes banknotes" : "",
          ...denomKeywords,
        ].join(" "),
      ),
    });
  });

  // 2. High-intent PKR Currency Bouquet shortcuts (e.g., "50", "50 rupees", "500 rupees")
  const denomShortcuts = [
    {
      note: 50,
      title: "50 Rupees Currency Bouquet (PKR 50 Notes)",
      subtitle: "Classic Eidi & Graduation Money Bouquet · Zero glue on notes",
      price: "From PKR 4,500",
      url: "/product/money-bouquets/classic-eidi-graduation-money-bouquet",
      recommended: true,
    },
    {
      note: 100,
      title: "100 Rupees Currency Bouquet (PKR 100 Notes)",
      subtitle: "Royal Emerald Money & Red Rose Bouquet · Crisp PKR 100 notes",
      price: "From PKR 4,500",
      url: "/product/money-bouquets/royal-emerald-money-red-rose-bouquet",
      recommended: false,
    },
    {
      note: 500,
      title: "500 Rupees Currency Bouquet (PKR 500 Notes)",
      subtitle: "Royal Emerald Money & Red Rose Bouquet · Popular wedding choice",
      price: "From PKR 12,500",
      url: "/product/money-bouquets/royal-emerald-money-red-rose-bouquet",
      recommended: false,
    },
    {
      note: 1000,
      title: "1,000 Rupees Currency Bouquet (PKR 1,000 Notes)",
      subtitle: "Golden Jubilee Ivory Rose Cash Bouquet · Luxury Nikah gift",
      price: "From PKR 23,000",
      url: "/product/money-bouquets/golden-jubilee-ivory-rose-cash-bouquet",
      recommended: false,
    },
    {
      note: 5000,
      title: "5,000 Rupees Currency Bouquet (PKR 5,000 Notes)",
      subtitle: "Golden Jubilee Ivory Rose Cash Bouquet · Grand milestone gift",
      price: "Custom PKR",
      url: "/product/money-bouquets/golden-jubilee-ivory-rose-cash-bouquet",
      recommended: false,
    },
  ];
  denomShortcuts.forEach((d) => {
    items.push({
      id: `denom-${d.note}`,
      type: "Currency",
      group: "Products",
      title: d.title,
      subtitle: d.subtitle,
      price: d.price,
      url: d.url,
      recommended: d.recommended,
      priority: 14,
      searchText: normalizeText(
        `${d.note} ${d.note} rupees pkr ${d.note} rs ${d.note} currency bouquet money bouquet cash note banknotes ${d.title} ${d.subtitle}`,
      ),
    });
  });

  // 3. Nested Product Categories (`/product/<category-slug>`)
  DEFAULT_CATEGORIES.filter((c) => c.enabled).forEach((cat) => {
    items.push({
      id: `cat-${cat.slug}`,
      type: "Collection",
      group: "Products",
      title: cat.name,
      subtitle: cat.tagline,
      price: `From ${formatPKR(cat.startingPrice)}`,
      url: `/product/${encodeURIComponent(cat.slug)}`,
      recommended: false,
      priority: 9,
      searchText: normalizeText(
        `${cat.name} ${cat.slug.replace(/-/g, " ")} ${cat.tagline} ${cat.description} ${cat.slug === "money-bouquets" ? "currency cash notes" : ""}`,
      ),
    });
  });

  // 4. Site Pages, Sections & FAQs (Intent recommendations)
  const pagesAndFaqs = [
    {
      id: "page-payment",
      type: "Page",
      group: "Pages & FAQs",
      title: "Payment Methods — COD, Bank Transfer (IBFT), JazzCash & EasyPaisa",
      subtitle: "Cash on Delivery in Karachi, Meezan/HBL IBFT, SadaPay & NayaPay",
      url: "/payment",
      recommended: true,
      priority: 15,
      keywords:
        "payment methods pay cod cash on delivery bank transfer ibft meezan hbl jazzcash easypaisa sadapay nayapay advance receipt slip",
    },
    {
      id: "faq-payment",
      type: "FAQ",
      group: "Pages & FAQs",
      title: "FAQ: How does payment work for PKR Money Bouquets?",
      subtitle: "COD up to PKR 15,000 for chocolate/snack bouquets · Advance IBFT/wallet for cash notes",
      url: "/#faqs",
      recommended: false,
      priority: 11,
      keywords:
        "faq payment money bouquet cod bank transfer ibft advance jazzcash easypaisa sadapay how to pay",
    },
    {
      id: "page-delivery",
      type: "Page",
      group: "Pages & FAQs",
      title: "Same-Day Karachi Delivery & Express Dispatch Policy",
      subtitle: "Order before 6:00 PM PKT · DHA, Clifton, PECHS, Gulshan, Johar & North Nazimabad",
      url: "/shipping-policy",
      recommended: true,
      priority: 15,
      keywords:
        "same day delivery shipping dispatch express midnight slots karachi dha clifton pechs gulshan johar north nazimabad bahria town charges fee 6pm",
    },
    {
      id: "faq-delivery",
      type: "FAQ",
      group: "Pages & FAQs",
      title: "FAQ: Do you offer same-day delivery across Karachi?",
      subtitle: "Yes — orders confirmed before 6:00 PM PKT qualify for same-day delivery",
      url: "/#faqs",
      recommended: false,
      priority: 10,
      keywords: "faq same day delivery karachi timing cutoff areas express rider",
    },
    {
      id: "faq-banknotes",
      type: "FAQ",
      group: "Pages & FAQs",
      title: "FAQ: Zero Glue on Banknotes — Are Currency Notes Damaged?",
      subtitle: "Crisp PKR 50–5,000 notes folded inside clear protective sleeves — 100% spendable",
      url: "/#faqs",
      recommended: false,
      priority: 11,
      keywords: "faq zero glue tape damage crisp currency banknotes notes sleeves spendable money",
    },
    {
      id: "page-contact",
      type: "Page",
      group: "Pages & FAQs",
      title: "Contact Karachi Bouquet & Custom WhatsApp Orders",
      subtitle: "Same-day quotes, corporate gifting, wedding bulk orders & WhatsApp support",
      url: "/contact",
      recommended: false,
      priority: 8,
      keywords: "contact whatsapp phone number custom order bulk corporate wedding support studio",
    },
    {
      id: "page-about",
      type: "Page",
      group: "Pages & FAQs",
      title: "About Karachi Bouquet Studio",
      subtitle: "Karachi's luxury handcrafted gifting studio for money, chocolate & snack bouquets",
      url: "/about",
      recommended: false,
      priority: 7,
      keywords: "about karachi bouquet studio atelier florist story handcrafted",
    },
    {
      id: "page-return",
      type: "Page",
      group: "Pages & FAQs",
      title: "Order Replacement & Freshness Guarantee Policy",
      subtitle: "Cancellation window, freshness guarantee & money bouquet handling terms",
      url: "/return-policy",
      recommended: false,
      priority: 7,
      keywords: "return replacement refund cancel cancellation policy freshness guarantee",
    },
    {
      id: "page-blog",
      type: "Blog",
      group: "Pages & FAQs",
      title: "Gifting Blog & Celebration Guides",
      subtitle: "Tips for PKR money bouquets, Ferrero Rocher arrangements & Eid hampers",
      url: "/blog",
      recommended: false,
      priority: 7,
      keywords: "blog guides articles ideas tips gifting karachi",
    },
  ];
  pagesAndFaqs.forEach((entry) => {
    items.push({
      id: entry.id,
      type: entry.type,
      group: entry.group,
      title: entry.title,
      subtitle: entry.subtitle,
      price: "",
      url: entry.url,
      recommended: entry.recommended,
      priority: entry.priority,
      searchText: normalizeText(`${entry.title} ${entry.subtitle} ${entry.keywords}`),
    });
  });

  // 5. Blog articles
  DEFAULT_BLOGS.filter((b) => b.enabled).forEach((blog) => {
    items.push({
      id: `blog-${blog.slug}`,
      type: "Blog",
      group: "Pages & FAQs",
      title: blog.title,
      subtitle: `${blog.category} · ${blog.readTime || 4} min read`,
      price: "",
      url: `/blog/${encodeURIComponent(blog.slug)}`,
      recommended: false,
      priority: 6,
      searchText: normalizeText(`${blog.title} ${blog.category} ${blog.excerpt} blog guide`),
    });
  });

  return items;
}

function scoreItem(item, normalizedQuery, rawTokens, expandedTokens) {
  const titleNorm = normalizeText(item.title);
  const haystack = item.searchText;
  const hayWords = haystack.split(" ");
  let score = 0;
  let matchedRawTokens = 0;

  if (titleNorm === normalizedQuery) score += 160;
  else if (titleNorm.startsWith(normalizedQuery)) score += 110;
  else if (titleNorm.includes(normalizedQuery)) score += 80;
  else if (haystack.includes(normalizedQuery)) score += 55;

  for (const token of rawTokens) {
    let tokenBest = 0;
    if (titleNorm.split(" ").some((w) => w === token)) {
      tokenBest = 55;
    } else if (titleNorm.split(" ").some((w) => w.startsWith(token))) {
      tokenBest = 42;
    } else if (hayWords.some((w) => w === token)) {
      tokenBest = 36;
    } else if (hayWords.some((w) => w.startsWith(token))) {
      tokenBest = 28;
    } else if (token.length >= 4) {
      const maxDist = token.length >= 6 ? 2 : 1;
      for (const word of hayWords) {
        if (word.length < 3) continue;
        const dist = levenshtein(token, word, maxDist);
        if (dist <= maxDist) {
          tokenBest = Math.max(tokenBest, dist === 1 ? 24 : 16);
          break;
        }
      }
    }
    if (tokenBest > 0) {
      matchedRawTokens += 1;
      score += tokenBest;
    }
  }

  // Synonym-expanded token boost
  let synonymHits = 0;
  for (const syn of expandedTokens) {
    if (rawTokens.includes(syn)) continue;
    if (hayWords.some((w) => w === syn || w.startsWith(syn))) {
      synonymHits += 1;
    }
  }
  if (synonymHits > 0) {
    score += Math.min(48, synonymHits * 16);
  }

  // Require at least one raw or synonym match
  if (matchedRawTokens === 0 && synonymHits === 0) return 0;

  // Bonus if ALL raw tokens matched (or query is covered via synonyms)
  if (matchedRawTokens === rawTokens.length && rawTokens.length > 0) {
    score += 30;
  }

  return score + (item.priority || 0) * 0.5;
}

function highlightText(text, tokens) {
  const safe = escapeHtml(text);
  const meaningful = tokens.filter((t) => t.length >= 2).slice(0, 4);
  if (!meaningful.length) return safe;
  const pattern = meaningful
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  try {
    return safe.replace(new RegExp(`(${pattern})`, "gi"), "<mark>$1</mark>");
  } catch {
    return safe;
  }
}

export function initSmartSearch({ products = [], productHref }) {
  const index = buildSearchIndex(products, productHref);
  const recommendedDefaults = index.filter((item) => item.recommended).slice(0, 5);

  // Inject mobile smart search drawer inside .site-header if mobile search icon exists
  const siteHeader = document.querySelector(".site-header");
  const mobileSearchTrigger = siteHeader?.querySelector(
    '.nav-actions .icon-button[aria-label="Search"]',
  );
  if (siteHeader && mobileSearchTrigger && !siteHeader.querySelector("[data-mobile-search-bar]")) {
    const bar = document.createElement("div");
    bar.className = "mobile-search-bar";
    bar.dataset.mobileSearchBar = "";
    bar.hidden = true;
    bar.innerHTML = `<div class="container"><div class="search smart-search-host">
      <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input type="search" placeholder="Search here..." aria-label="Search here" autocomplete="off">
    </div></div>`;
    siteHeader.appendChild(bar);
    mobileSearchTrigger.removeAttribute("onclick");
    mobileSearchTrigger.setAttribute("aria-expanded", "false");
    mobileSearchTrigger.addEventListener("click", () => {
      const opening = bar.hidden;
      bar.hidden = !opening;
      mobileSearchTrigger.setAttribute("aria-expanded", String(opening));
      if (opening) {
        const inp = bar.querySelector("input");
        inp?.focus();
      }
    });
  }

  const searchBoxes = [...document.querySelectorAll(".search")];
  searchBoxes.forEach((box, boxIdx) => {
    const input = box.querySelector('input[type="search"]');
    if (!input || box.dataset.smartSearchBound === "1") return;
    box.dataset.smartSearchBound = "1";
    box.classList.add("smart-search-host");

    input.setAttribute("placeholder", "Search here...");
    input.setAttribute("aria-label", "Search here");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");

    const dropdownId = `kb-smart-search-list-${boxIdx}`;
    input.setAttribute("aria-controls", dropdownId);

    const dropdown = document.createElement("div");
    dropdown.className = "smart-search-dropdown";
    dropdown.id = dropdownId;
    dropdown.setAttribute("role", "listbox");
    dropdown.hidden = true;
    box.appendChild(dropdown);

    let activeIndex = -1;
    let currentItems = [];

    const closeDropdown = () => {
      dropdown.hidden = true;
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
      activeIndex = -1;
    };

    const setActive = (nextIdx) => {
      const options = [...dropdown.querySelectorAll(".smart-search-item")];
      if (!options.length) {
        activeIndex = -1;
        return;
      }
      activeIndex = ((nextIdx % options.length) + options.length) % options.length;
      options.forEach((el, idx) => {
        const selected = idx === activeIndex;
        el.classList.toggle("is-active", selected);
        el.setAttribute("aria-selected", String(selected));
        if (selected) {
          input.setAttribute("aria-activedescendant", el.id);
          el.scrollIntoView({ block: "nearest" });
        }
      });
    };

    const renderGroupHtml = (label, list, tokens, startIndex) => {
      if (!list.length) return "";
      return `<div class="smart-search-group">
        <div class="smart-search-group-title">${escapeHtml(label)}</div>
        ${list
          .map((item, offset) => {
            const optIdx = startIndex + offset;
            return `<a class="smart-search-item" id="${dropdownId}-opt-${optIdx}" role="option" aria-selected="false" href="${escapeHtml(item.url)}">
              <div class="smart-search-item-main">
                <span class="smart-search-item-title">${highlightText(item.title, tokens)}</span>
                <span class="smart-search-item-sub">${highlightText(item.subtitle, tokens)}</span>
              </div>
              <div class="smart-search-item-meta">
                ${item.price ? `<span class="smart-search-price tabular-nums">${escapeHtml(item.price)}</span>` : ""}
                <span class="smart-search-tag">${escapeHtml(item.type)}</span>
              </div>
            </a>`;
          })
          .join("")}
      </div>`;
    };

    const updateDropdown = () => {
      const rawQuery = input.value.trim();
      const normalizedQuery = normalizeText(rawQuery);
      const rawTokens = tokenize(rawQuery);
      activeIndex = -1;
      input.removeAttribute("aria-activedescendant");

      if (!normalizedQuery) {
        currentItems = recommendedDefaults;
        dropdown.innerHTML =
          renderGroupHtml("Recommended", recommendedDefaults, [], 0) +
          `<div class="smart-search-footer">Try searching: <button type="button" data-quick-term="50 rupees">50 rupees</button> <button type="button" data-quick-term="ferrero">ferrero</button> <button type="button" data-quick-term="payment">payment</button> <button type="button" data-quick-term="delivery">delivery</button></div>`;
        dropdown.hidden = false;
        input.setAttribute("aria-expanded", "true");
        return;
      }

      const expandedTokens = expandTokens(rawTokens);
      const scored = index
        .map((item) => ({
          item,
          score: scoreItem(item, normalizedQuery, rawTokens, expandedTokens),
        }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score);

      const productMatches = scored
        .filter((e) => e.item.group === "Products")
        .slice(0, 4)
        .map((e) => e.item);
      const infoMatches = scored
        .filter((e) => e.item.group === "Pages & FAQs")
        .slice(0, 3)
        .map((e) => e.item);

      const shownIds = new Set([...productMatches, ...infoMatches].map((i) => i.id));
      const fallbackRecs = recommendedDefaults
        .filter((item) => !shownIds.has(item.id))
        .slice(0, productMatches.length + infoMatches.length < 3 ? 3 : 2);

      currentItems = [...productMatches, ...infoMatches, ...fallbackRecs];

      let html = "";
      let cursor = 0;
      if (productMatches.length) {
        html += renderGroupHtml("Bouquets & Currency Notes", productMatches, rawTokens, cursor);
        cursor += productMatches.length;
      }
      if (infoMatches.length) {
        html += renderGroupHtml("Pages, Delivery & FAQs", infoMatches, rawTokens, cursor);
        cursor += infoMatches.length;
      }
      if (!productMatches.length && !infoMatches.length) {
        html += `<div class="smart-search-empty">No exact match for "<strong>${escapeHtml(rawQuery)}</strong>" — check recommended picks below.</div>`;
      }
      if (fallbackRecs.length) {
        html += renderGroupHtml("Recommended", fallbackRecs, [], cursor);
      }

      dropdown.innerHTML = html;
      dropdown.hidden = false;
      input.setAttribute("aria-expanded", "true");
    };

    input.addEventListener("focus", updateDropdown);
    input.addEventListener("click", () => {
      if (dropdown.hidden) updateDropdown();
    });
    input.addEventListener("input", updateDropdown);

    input.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (dropdown.hidden) updateDropdown();
        setActive(activeIndex + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (dropdown.hidden) updateDropdown();
        setActive(activeIndex <= 0 ? currentItems.length - 1 : activeIndex - 1);
      } else if (event.key === "Escape") {
        if (!dropdown.hidden) {
          event.preventDefault();
          closeDropdown();
        }
      } else if (event.key === "Enter") {
        const options = [...dropdown.querySelectorAll(".smart-search-item")];
        if (!dropdown.hidden && activeIndex >= 0 && options[activeIndex]) {
          event.preventDefault();
          location.href = options[activeIndex].getAttribute("href");
          return;
        }
        if (!input.hasAttribute("data-search-products") && input.value.trim()) {
          event.preventDefault();
          if (currentItems[0] && currentItems[0].group === "Pages & FAQs" && scoreItem(currentItems[0], normalizeText(input.value), tokenize(input.value), expandTokens(tokenize(input.value))) >= 70) {
            location.href = currentItems[0].url;
          } else {
            location.href = `/product?q=${encodeURIComponent(input.value.trim())}`;
          }
        }
      }
    });

    dropdown.addEventListener("mousedown", (event) => {
      const quickBtn = event.target.closest("[data-quick-term]");
      if (quickBtn) {
        event.preventDefault();
        input.value = quickBtn.dataset.quickTerm;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (!box.contains(event.target)) {
        closeDropdown();
      }
    });
  });
}
