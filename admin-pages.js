const PAGES_KEY = "kb_pages_v1";
const pageSeeds = [
  {
    key: "home",
    label: "Home",
    file: "index.html",
    icon: "home",
    heading: "Money, Chocolate & Snack Bouquets Delivered Fresh in Karachi",
    headingLevel: "h1",
    paragraph:
      "Handcrafted PKR cash bouquets, imported Ferrero Rocher rose arrangements, loaded snack bouquets, and bespoke Eid & wedding hampers delivered same-day across Karachi.",
    featuredHeading: "Best-Selling Bouquets",
    featuredHeadingLevel: "h2",
    arrivalsHeading: "Featured Bouquet Categories",
    arrivalsHeadingLevel: "h2",
    comingHeading: "Seasonal Karachi Bouquet Editions",
    comingHeadingLevel: "h2",
    whyHeading: "Why Karachi Orders With Us",
    whyHeadingLevel: "h2",
    stepsHeading: "How Ordering Works",
    stepsHeadingLevel: "h2",
    testimonialsHeading: "Loved Across Karachi",
    testimonialsHeadingLevel: "h2",
    faqHeading: "Frequently Asked Questions",
    faqHeadingLevel: "h2",
    metaTitle: "Karachi Bouquet | Money, Chocolate & Snack Bouquets in Karachi",
    metaDescription:
      "Handcrafted PKR Money Bouquets, Ferrero Rocher Chocolate Bouquets, Snack Bouquets, and custom gifts delivered same-day in Karachi.",
    canonical: "https://karachi-bouquet-store.vercel.app/",
    keywords: "Karachi Bouquet, money bouquet Karachi, chocolate bouquet Karachi, snack bouquet",
    enabled: true,
    seoIndex: true,
  },
  {
    key: "categories",
    label: "Categories",
    file: "categories.html",
    icon: "category",
    heading: "Shop Karachi Bouquet Categories",
    paragraph:
      "Browse Money Bouquets, Chocolate Bouquets, Snack Bouquets, and Custom & Occasion Gifts.",
    metaTitle: "Bouquet Categories | Karachi Bouquet",
    metaDescription:
      "Explore all Karachi Bouquet categories with PKR pricing and same-day Karachi delivery.",
    canonical: "https://karachi-bouquet-store.vercel.app/categories",
    keywords: "bouquet categories Karachi, money bouquets, chocolate bouquets",
    enabled: true,
    seoIndex: true,
  },
  {
    key: "category",
    label: "Category View",
    file: "category.html",
    icon: "filter_list",
    heading: "Money Bouquets",
    paragraph:
      "Filter Karachi Bouquet arrangements by PKR note denomination and price band.",
    metaTitle: "Shop by Category | Karachi Bouquet",
    metaDescription:
      "Filter bouquets by PKR note denomination, price range, and style.",
    canonical: "https://karachi-bouquet-store.vercel.app/category",
    keywords: "PKR money bouquet, Karachi gifts",
    enabled: true,
    seoIndex: true,
  },
  {
    key: "products",
    label: "All Bouquets",
    file: "products.html",
    icon: "inventory_2",
    heading: "All Bouquets & Custom Gifts",
    paragraph:
      "Handcrafted PKR money bouquets, imported chocolate arrangements, gourmet snack bouquets, and bespoke celebration hampers.",
    metaTitle: "All Bouquets & Custom Gifts | Karachi Bouquet",
    metaDescription:
      "Explore our complete Karachi Bouquet catalog and order directly on WhatsApp.",
    canonical: "https://karachi-bouquet-store.vercel.app/products",
    keywords: "Karachi bouquets, gift delivery Karachi, WhatsApp bouquet order",
    enabled: true,
    seoIndex: true,
  },
  {
    key: "product",
    label: "Product Detail",
    file: "product.html",
    icon: "shopping_bag",
    heading: "Royal Emerald Money & Red Rose Bouquet",
    paragraph:
      "Customize your PKR note denomination, gift card message, and Karachi delivery area.",
    metaTitle: "Custom Bouquet Order | Karachi Bouquet",
    metaDescription:
      "Customize your bouquet and place an instant WhatsApp order with Karachi Bouquet.",
    canonical: "https://karachi-bouquet-store.vercel.app/product",
    keywords: "money bouquet order Karachi, custom bouquet",
    enabled: true,
    seoIndex: true,
  },
  {
    key: "blog",
    label: "Journal",
    file: "blog.html",
    icon: "article",
    heading: "Gifting Journal & Celebration Guides",
    paragraph:
      "Inspiration for PKR money bouquets, chocolate arrangements, and thoughtful celebration gifting across Karachi.",
    metaTitle: "Gifting Journal & Guides | Karachi Bouquet",
    metaDescription:
      "Read Karachi Bouquet gifting guides for weddings, Eid, birthdays, and graduations.",
    canonical: "https://karachi-bouquet-store.vercel.app/blog",
    keywords: "Karachi gifting guide, money bouquet ideas",
    enabled: true,
    seoIndex: true,
  },
  {
    key: "blog-detail",
    label: "Journal Article",
    file: "blog-detail.html",
    icon: "menu_book",
    heading: "How to Choose the Perfect PKR Money Bouquet in Karachi",
    paragraph:
      "Choosing note counts, PKR denominations, and fresh floral palettes for cash bouquets.",
    metaTitle: "How to Choose a PKR Money Bouquet in Karachi | Karachi Bouquet",
    metaDescription:
      "Guide to PKR note counts, zero-glue folding, and same-day Karachi delivery.",
    canonical: "https://karachi-bouquet-store.vercel.app/blog/how-to-choose-a-money-bouquet-in-karachi",
    keywords: "money bouquet Karachi, PKR cash bouquet",
    enabled: true,
    seoIndex: true,
  },
  {
    key: "about",
    label: "About",
    file: "about.html",
    icon: "storefront",
    heading: "Crafting Memorable Bouquets for Every Karachi Celebration",
    paragraph:
      "Karachi Bouquet specializes in handcrafted PKR money bouquets, chocolate bouquets, snack bouquets, and bespoke hampers.",
    metaTitle: "About Us | Karachi Bouquet",
    metaDescription:
      "Meet Karachi Bouquet—Karachi's luxury handcrafted gifting atelier.",
    canonical: "https://karachi-bouquet-store.vercel.app/about",
    keywords: "about Karachi Bouquet, Karachi florist",
    enabled: true,
    seoIndex: true,
  },
  {
    key: "contact",
    label: "Contact",
    file: "contact.html",
    icon: "support_agent",
    heading: "Contact Karachi Bouquet",
    paragraph:
      "Reach our Karachi studio on WhatsApp for same-day delivery, custom denominations, and event bulk orders.",
    metaTitle: "Contact & Custom Orders | Karachi Bouquet",
    metaDescription:
      "Contact Karachi Bouquet on WhatsApp for custom quotes and same-day Karachi delivery.",
    canonical: "https://karachi-bouquet-store.vercel.app/contact",
    keywords: "contact Karachi Bouquet, Karachi WhatsApp florist",
    enabled: true,
    seoIndex: true,
  },
  {
    key: "payment",
    label: "Payment",
    file: "payment.html",
    icon: "payments",
    heading: "Karachi Bouquet Payment Methods",
    paragraph: "Pay in PKR via COD (Karachi), Meezan/HBL IBFT Bank Transfer, JazzCash, EasyPaisa, or SadaPay.",
    metaTitle: "Payment Methods (PKR) | Karachi Bouquet",
    metaDescription:
      "View Karachi Bouquet PKR payment options and submit transfer receipts.",
    canonical: "https://karachi-bouquet-store.vercel.app/payment",
    keywords: "Karachi Bouquet payment, IBFT, JazzCash, EasyPaisa, COD Karachi",
    enabled: true,
    seoIndex: true,
  },
  {
    key: "return-policy",
    label: "Replacement Policy",
    file: "return-policy.html",
    icon: "assignment_return",
    heading: "Order, Cancellation & Replacement Policy",
    paragraph:
      "Freshness guarantee, pre-dispatch photo approval, and replacement policy for Karachi deliveries.",
    metaTitle: "Order & Replacement Policy | Karachi Bouquet",
    metaDescription:
      "Read Karachi Bouquet's freshness guarantee, cancellation window, and replacement terms.",
    canonical: "https://karachi-bouquet-store.vercel.app/return-policy",
    keywords: "Karachi Bouquet policy, bouquet replacement",
    enabled: true,
    seoIndex: true,
  },
];
const pageDialog = document.querySelector("[data-page-dialog]"),
  pageForm = document.querySelector("[data-page-form]"),
  seoConfirmDialog = document.querySelector("[data-seo-confirm-dialog]"),
  seoConfirmForm = document.querySelector("[data-seo-confirm-form]");
let pendingSeoChange = null;
const headingLevelOptions =
  '<option value="h1">H1 — Primary</option><option value="h2">H2 — Section</option><option value="h3">H3 — Subsection</option>';
const mainHeadingInput = pageForm.elements.heading,
  mainHeadingLabel = mainHeadingInput.closest("label"),
  mainHeadingLevel = document.createElement("select");
mainHeadingLevel.name = "headingLevel";
mainHeadingLevel.className = "heading-level-select";
mainHeadingLevel.setAttribute("aria-label", "Main heading level");
mainHeadingLevel.innerHTML = headingLevelOptions;
mainHeadingLabel.append(mainHeadingLevel);
const homeSectionFields = document.createElement("fieldset");
homeSectionFields.className = "home-section-fields";
homeSectionFields.dataset.homeSectionFields = "";
homeSectionFields.hidden = true;
homeSectionFields.innerHTML =
  '<legend>Home section headings</legend><p>Edit each heading and choose its semantic HTML level.</p><div class="home-heading-grid"><label>Featured products<div><input type="text" name="featuredHeading" maxlength="70"><select name="featuredHeadingLevel">' +
  headingLevelOptions +
  '</select></div></label><label>New arrivals<div><input type="text" name="arrivalsHeading" maxlength="70"><select name="arrivalsHeadingLevel">' +
  headingLevelOptions +
  '</select></div></label><label>Coming soon<div><input type="text" name="comingHeading" maxlength="70"><select name="comingHeadingLevel">' +
  headingLevelOptions +
  '</select></div></label><label>Why choose us<div><input type="text" name="whyHeading" maxlength="70"><select name="whyHeadingLevel">' +
  headingLevelOptions +
  '</select></div></label><label>Ordering steps<div><input type="text" name="stepsHeading" maxlength="70"><select name="stepsHeadingLevel">' +
  headingLevelOptions +
  '</select></div></label><label>Testimonials<div><input type="text" name="testimonialsHeading" maxlength="70"><select name="testimonialsHeadingLevel">' +
  headingLevelOptions +
  '</select></div></label><label>FAQs<div><input type="text" name="faqHeading" maxlength="70"><select name="faqHeadingLevel">' +
  headingLevelOptions +
  "</select></div></label></div>";
pageForm.querySelector(".page-form-row").before(homeSectionFields);
function loadPages() {
  try {
    const saved = JSON.parse(localStorage.getItem(PAGES_KEY));
    if (Array.isArray(saved))
      return pageSeeds.map((seed) => ({
        headingLevel: "h1",
        ...seed,
        ...saved.find((p) => p.key === seed.key),
      }));
  } catch {}
  return structuredClone(pageSeeds).map((page) => ({
    headingLevel: "h1",
    ...page,
  }));
}
let managedPages = loadPages();
function savePages() {
  localStorage.setItem(PAGES_KEY, JSON.stringify(managedPages));
  if (window.KarachiBouquetDB?.configured)
    Promise.all(managedPages.map(page => window.KarachiBouquetDB.save("pages", {page_key:page.key,title:page.label,enabled:page.enabled,seo_index:page.seoIndex,content:{heading:page.heading,paragraph:page.paragraph,headingLevel:page.headingLevel,featuredHeading:page.featuredHeading,featuredHeadingLevel:page.featuredHeadingLevel,arrivalsHeading:page.arrivalsHeading,arrivalsHeadingLevel:page.arrivalsHeadingLevel,comingHeading:page.comingHeading,comingHeadingLevel:page.comingHeadingLevel,whyHeading:page.whyHeading,whyHeadingLevel:page.whyHeadingLevel,stepsHeading:page.stepsHeading,stepsHeadingLevel:page.stepsHeadingLevel,testimonialsHeading:page.testimonialsHeading,testimonialsHeadingLevel:page.testimonialsHeadingLevel,faqHeading:page.faqHeading,faqHeadingLevel:page.faqHeadingLevel},meta_title:page.metaTitle,meta_description:page.metaDescription,keywords:String(page.keywords||"").split(",").map(item=>item.trim()).filter(Boolean),canonical_url:page.canonical}))).catch(error=>toast(`Page database sync failed: ${error.message}`));
  renderPages();
  if (typeof toast === "function") toast("Page settings saved.");
}
function renderPages() {
  document.querySelector("[data-pages-grid]").innerHTML = managedPages
    .map(
      (page) =>
        `<article class="page-card"><div class="page-card-head"><span class="page-icon"><span class="material-symbols-outlined">${page.icon}</span></span><span class="page-state ${page.enabled ? "" : "disabled"}">${page.enabled ? "Enabled" : "Disabled"}</span></div><div><h3>${page.label}</h3><p>${page.heading}</p></div><div class="page-card-meta"><span>${page.seoIndex ? "Index" : "Noindex"}</span><span>${page.metaTitle.length}/60 title</span><span>${page.metaDescription.length}/160 meta</span></div><div class="page-card-actions"><button type="button" data-edit-page="${page.key}"><span class="material-symbols-outlined">edit</span>Edit</button><a href="${page.file}?preview=1" target="_blank"><span class="material-symbols-outlined">visibility</span></a></div></article>`,
    )
    .join("");
}
function updatePagePreview() {
  const data = Object.fromEntries(new FormData(pageForm).entries());
  document.querySelector("[data-page-heading-count]").textContent =
    `${(data.heading || "").length}/100`;
  document.querySelector("[data-page-paragraph-count]").textContent =
    `${(data.paragraph || "").length}/400`;
  document.querySelector("[data-page-title-count]").textContent =
    `${(data.metaTitle || "").length}/60`;
  document.querySelector("[data-page-meta-count]").textContent =
    `${(data.metaDescription || "").length}/160`;
  document.querySelector("[data-page-preview-title]").textContent =
    data.metaTitle || "Page title";
  document.querySelector("[data-page-preview-url]").textContent =
    data.canonical || "https://karachi-bouquet-store.vercel.app/page";
  document.querySelector("[data-page-preview-description]").textContent =
    data.metaDescription || "Meta description preview";
}
function openPageEditor(key) {
  const page = managedPages.find((p) => p.key === key);
  if (!page) return;
  pageForm.reset();
  for (const element of pageForm.elements) {
    if (!element.name || !(element.name in page)) continue;
    if (element.type === "checkbox")
      element.checked = Boolean(page[element.name]);
    else element.value = page[element.name] ?? "";
  }
  document.querySelector("[data-home-section-fields]").hidden = key !== "home";
  document.querySelector("[data-page-dialog-title]").textContent =
    `Edit ${page.label}`;
  document.querySelector("[data-view-page]").href = `${page.file}?preview=1`;
  updatePagePreview();
  pageDialog.showModal();
}
function requestSeoChange(desired) {
  const page = managedPages.find((p) => p.key === pageForm.elements.key.value);
  if (!page) return;
  pendingSeoChange = { desired, page };
  const action = desired ? "INDEX" : "NOINDEX",
    phrase = `${action} ${page.label}`;
  document.querySelector("[data-seo-confirm-title]").textContent = desired
    ? `Index ${page.label}?`
    : `Set ${page.label} to noindex?`;
  document.querySelector("[data-seo-confirm-message]").textContent = desired
    ? "This page may become eligible to appear in Google and other search results after search engines crawl it."
    : "This page will ask search engines not to show it in search results.";
  document.querySelector("[data-seo-confirm-impact]").textContent = desired
    ? "Only enable indexing when the page content, title, description and canonical URL are ready."
    : "Removing a page from search results can take time and may reduce organic traffic.";
  document.querySelector("[data-seo-confirm-phrase]").textContent = phrase;
  const input = document.querySelector("[data-seo-confirm-input]");
  input.value = "";
  input.dataset.phrase = phrase;
  document.querySelector("[data-approve-seo-confirm]").disabled = true;
  seoConfirmDialog.showModal();
  setTimeout(() => input.focus(), 0);
}
pageForm.elements.seoIndex.addEventListener("change", (event) => {
  const desired = event.target.checked;
  event.target.checked = !desired;
  requestSeoChange(desired);
});
document
  .querySelector("[data-seo-confirm-input]")
  .addEventListener("input", (event) => {
    document.querySelector("[data-approve-seo-confirm]").disabled =
      event.target.value.trim() !== event.target.dataset.phrase;
  });
seoConfirmForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("[data-seo-confirm-input]");
  if (!pendingSeoChange || input.value.trim() !== input.dataset.phrase) return;
  pageForm.elements.seoIndex.checked = pendingSeoChange.desired;
  pendingSeoChange = null;
  seoConfirmDialog.close();
  if (typeof toast === "function")
    toast("SEO indexing choice confirmed. Save the page to apply it.");
});
document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.editPage) openPageEditor(button.dataset.editPage);
  if (button.hasAttribute("data-close-page")) pageDialog.close();
  if (button.hasAttribute("data-cancel-seo-confirm")) {
    pendingSeoChange = null;
    seoConfirmDialog.close();
  }
});
pageForm.addEventListener("input", updatePagePreview);
pageForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!pageForm.reportValidity()) return;
  const data = Object.fromEntries(new FormData(pageForm).entries()),
    key = data.key;
  data.enabled = pageForm.elements.enabled.checked;
  data.seoIndex = pageForm.elements.seoIndex.checked;
  managedPages = managedPages.map((page) =>
    page.key === key ? { ...page, ...data } : page,
  );
  savePages();
  pageDialog.close();
});
renderPages();
