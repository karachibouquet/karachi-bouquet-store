import { STORE_THEMES, applyStoreTheme } from "./theme-config.js";
import { DEFAULT_PAYMENT_ACCOUNTS } from "./store-config.js";

(() => {
  const db = window.KarachiBouquetDB,
    esc = (value) =>
      String(value ?? "").replace(
        /[&<>'"]/g,
        (char) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            "'": "&#39;",
            '"': "&quot;",
          })[char],
      );
  const nav = document.querySelector(".admin-sidebar nav"),
    requestButton = nav.querySelector('[data-admin-view="requests"]'),
    button = document.createElement("button");
  button.dataset.adminView = "business";
  button.innerHTML =
    '<span class="material-symbols-outlined">business_center</span>Business Center';
  nav.insertBefore(button, requestButton);
  const view = document.createElement("section");
  view.className = "admin-view";
  view.dataset.view = "business";
  view.innerHTML =
    '<div class="content-toolbar"><div><h2>Business Center</h2><p>Orders, payments and website operations in one simple workspace.</p></div><button class="admin-btn secondary" data-pro-backup><span class="material-symbols-outlined">download</span>Full backup</button></div><div class="pro-tabs"></div><div class="pro-panels"></div>';
  document
    .querySelector(".admin-content")
    .insertBefore(view, document.querySelector('[data-view="requests"]'));
  const modules = [
    ["orders", "receipt_long", "Orders"],
    ["payments", "payments", "Payments"],
    ["reviews", "reviews", "Reviews"],
    ["categories", "category", "Categories"],
    ["team", "group", "Team"],
    ["settings", "tune", "Settings"],
    ["media", "perm_media", "Media"],
    ["analytics", "monitoring", "Analytics"],
  ];
  const tabs = view.querySelector(".pro-tabs"),
    panels = view.querySelector(".pro-panels");
  modules.forEach(([key, icon, label], index) => {
    tabs.insertAdjacentHTML(
      "beforeend",
      `<button class="${index ? "" : "active"}" data-pro-tab="${key}"><span class="material-symbols-outlined">${icon}</span>${label}</button>`,
    );
    panels.insertAdjacentHTML(
      "beforeend",
      `<section class="pro-panel ${index ? "" : "active"}" data-pro-panel="${key}"><div class="content-empty">Loading ${label.toLowerCase()}…</div></section>`,
    );
  });
  tabs.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-pro-tab]");
    if (!tab) return;
    tabs
      .querySelectorAll("button")
      .forEach((item) => item.classList.toggle("active", item === tab));
    panels
      .querySelectorAll(".pro-panel")
      .forEach((panel) =>
        panel.classList.toggle(
          "active",
          panel.dataset.proPanel === tab.dataset.proTab,
        ),
      );
  });
  const local = (key) => {
      try {
        return JSON.parse(localStorage.getItem(key)) || [];
      } catch {
        return [];
      }
    },
    saveLocal = (key, data) => localStorage.setItem(key, JSON.stringify(data));
  let state = {
    orders: [],
    payments: [],
    reviews: [],
    categories: [],
    team: [],
    analytics: [],
  };
  async function load() {
    if (db?.configured) {
      const resources = [
        "orders",
        "payment_confirmations",
        "product_reviews",
        "categories",
        "profiles",
        "analytics_events",
      ];
      const results = await Promise.all(
        resources.map((resource) => db.list(resource).catch(() => [])),
      );
      [
        state.orders,
        state.payments,
        state.reviews,
        state.categories,
        state.team,
        state.analytics,
      ] = results;
    } else {
      state.orders = local("kb_orders_v1");
      state.payments = local("kb_payments_v1");
      state.reviews = local("kb_reviews_v1");
      state.categories = local("kb_categories_v1").length
        ? local("kb_categories_v1")
        : window.KarachiBouquetCategories.getAll();
      state.team = local("kb_users_v1");
      state.analytics = local("kb_analytics_v1");
    }
    render();
  }
  const statusSelect = (item, resource, values) =>
    `<select data-pro-status="${resource}" data-id="${item.id}">${values.map((value) => `<option ${item.status === value ? "selected" : ""}>${value}</option>`).join("")}</select>`;
  function render() {
    window.KarachiBouquetCategories.set(state.categories);
    panel(
      "orders",
      state.orders.length
        ? state.orders
            .map((order) =>
              row(
                "receipt_long",
                `Order #${order.order_number || order.id}`,
                `${esc(order.customer_name)} · ${esc(order.phone)} · $${Number(order.total || 0).toLocaleString("en-PK")}${order.offer_code ? ` · Offer ${esc(order.offer_code)}` : ""}${order.delivery_included ? " · Delivery included" : ` · Delivery Rs. ${Number(order.delivery_fee || 0).toLocaleString("en-PK")}`}`,
                statusSelect(order, "orders", [
                  "pending",
                  "confirmed",
                  "processing",
                  "shipped",
                  "delivered",
                  "cancelled",
                  "returned",
                ]),
              ),
            )
            .join("")
        : empty("No orders recorded yet."),
    );
    panel(
      "payments",
      state.payments.length
        ? state.payments
            .map((payment) =>
              row(
                "payments",
                `${esc(payment.customer_name)} · PKR ${Number(payment.amount).toLocaleString("en-PK")}`,
                `${esc(payment.method)} · ${new Date(payment.created_at).toLocaleDateString("en-PK")}`,
                statusSelect(payment, "payment_confirmations", [
                  "pending_verification",
                  "paid",
                  "rejected",
                  "refunded",
                ]),
              ),
            )
            .join("")
        : empty("No payment slips awaiting verification."),
    );
    panel(
      "reviews",
      state.reviews.length
        ? state.reviews
            .map((review) =>
              row(
                "star",
                `${review.rating}/5 · ${esc(review.title || "Product review")}`,
                esc(review.body),
                `<button class="admin-btn ${review.approved ? "secondary" : "primary"}" data-review-approve="${review.id}">${review.approved ? "Approved" : "Approve"}</button>`,
              ),
            )
            .join("")
        : empty("No customer reviews yet."),
    );
    panel(
      "categories",
      `<div class="category-manager-intro"><span class="material-symbols-outlined">account_tree</span><div><strong>Shared Category Manager</strong><small>One category list for Products, Blogs and Upcoming.</small></div></div><form class="pro-inline-form" data-category-form><input class="field" name="name" required placeholder="New shared category name"><button class="admin-btn primary">Add category</button></form>${state.categories.map((category) => row("category", esc(category.name), `Products · Blogs · Upcoming · /${esc(category.slug)}`, `<button data-category-delete="${category.id}" class="icon-action" title="Delete category"><span class="material-symbols-outlined">delete</span></button>`)).join("") || empty("No managed categories yet. Add one category to use it everywhere.")}`,
    );
    panel(
      "team",
      state.team.length
        ? state.team
            .map((member) =>
              row(
                "person",
                esc(member.full_name || member.name),
                `${esc(member.role)} · ${esc(member.approval || member.status)}`,
                member.approval === "pending"
                  ? `<button class="admin-btn primary" data-team-approve="${member.id}">Approve</button>`
                  : "",
              ),
            )
            .join("")
        : empty("No team accounts available."),
    );
    const settings = JSON.parse(
      localStorage.getItem("kb_global_settings_v1") || "{}",
    );
    applyStoreTheme(settings.theme || "karachi-emerald", settings.primaryColor || "#0F3D2E");
    panel(
      "settings",
      `<form class="pro-settings" data-settings-form>
        <div class="content-form-row"><label>Business name<input class="field" name="businessName" value="${esc(settings.businessName || "Karachi Bouquet")}"></label><label>Store tagline<input class="field" name="tagline" value="${esc(settings.tagline || "Handcrafted Money, Chocolate & Snack Bouquets in Karachi")}"></label></div>
        <div class="content-form-row"><label>WhatsApp number<input class="field tabular-nums" name="whatsapp" inputmode="numeric" placeholder="923161013991" value="${esc(settings.whatsapp || "")}"></label><label>Support email<input class="field" type="email" name="email" value="${esc(settings.email || "")}"></label></div>
        <fieldset class="theme-picker"><legend>Store colour theme</legend><p>Selecting a theme instantly updates the storefront preview.</p><div>${STORE_THEMES.map((theme) => `<label style="--theme-colour:${theme.primary};--theme-soft:${theme.soft}"><input type="radio" name="theme" value="${theme.id}" ${(settings.theme || "karachi-emerald") === theme.id ? "checked" : ""}><span><i></i><b>${theme.name}</b><small>${theme.primary}</small></span></label>`).join("")}</div></fieldset>
        <div class="content-form-row"><label>Custom primary colour<input class="field" type="color" name="primaryColor" value="${esc(settings.primaryColor || "#0F3D2E")}"><small>Selecting a preset will automatically update this color.</small></label><label>Default Karachi delivery fee (PKR)<input class="field tabular-nums" type="number" min="0" name="deliveryFee" value="${esc(settings.deliveryFee || "350")}"></label></div>
        <div class="content-form-row"><label>Default delivery treatment<select class="field" name="deliveryMode"><option value="separate" ${(settings.deliveryMode || "separate")==="separate"?"selected":""}>Charge by Karachi area</option><option value="owner_confirm" ${settings.deliveryMode==="owner_confirm"?"selected":""}>Confirm on WhatsApp</option><option value="included" ${settings.deliveryMode==="included"?"selected":""}>Included in bouquet price</option><option value="free" ${settings.deliveryMode==="free"?"selected":""}>Free Karachi delivery</option></select></label><label>Same-day cutoff (PKT)<input class="field" name="cutoffTime" value="${esc(settings.cutoffTime || "6:00 PM PKT")}"></label></div>
        <div class="content-form-row"><label>Facebook URL<input class="field" type="url" name="facebook" value="${esc(settings.facebook || "")}"></label><label>Instagram URL<input class="field" type="url" name="instagram" value="${esc(settings.instagram || "")}"></label></div>
        <details open class="admin-payment-settings">
          <summary>Payment &amp; Checkout Account Settings (Meezan Bank, JazzCash, EasyPaisa)</summary>
          <p class="admin-payment-hint">Update account numbers and IBAN below — live payment cards on /payment and checkout update automatically without editing logo images.</p>
          <div class="admin-payment-grid">
            <div class="admin-payment-card">
              <div class="admin-payment-card-head">
                <img src="/payments/meezan-bank.webp" alt="Meezan Bank" class="h-8 w-auto object-contain" width="364" height="113" />
                <span>Meezan Bank (IBFT / Raast)</span>
              </div>
              <div class="content-form-row">
                <label>Account Title<input class="field" name="meezanTitle" placeholder="Karachi Bouquet" value="${esc(settings.meezanTitle || settings.accountTitle || DEFAULT_PAYMENT_ACCOUNTS.meezanBank.accountTitle)}"></label>
                <label>Account Number<input class="field tabular-nums" name="meezanAccountNumber" placeholder="0101-0100000000" value="${esc(settings.meezanAccountNumber || DEFAULT_PAYMENT_ACCOUNTS.meezanBank.accountNumber)}"></label>
              </div>
              <div class="content-form-row">
                <label>Meezan Bank IBAN<input class="field tabular-nums" name="meezanIban" placeholder="PK00MEZN0001010100000000" value="${esc(settings.meezanIban || DEFAULT_PAYMENT_ACCOUNTS.meezanBank.iban)}"></label>
                <label>Branch / Note<input class="field" name="meezanBranch" placeholder="Karachi Main Branch" value="${esc(settings.meezanBranch || DEFAULT_PAYMENT_ACCOUNTS.meezanBank.branch)}"></label>
              </div>
            </div>
            <div class="admin-payment-card">
              <div class="admin-payment-card-head">
                <img src="/payments/jazzcash.webp" alt="JazzCash" class="h-8 w-auto object-contain" width="170" height="140" />
                <span>JazzCash Mobile Wallet</span>
              </div>
              <div class="content-form-row">
                <label>JazzCash Account Number<input class="field tabular-nums" name="jazzcashNumber" inputmode="tel" placeholder="0316-1013991" value="${esc(settings.jazzcashNumber || DEFAULT_PAYMENT_ACCOUNTS.jazzcash.accountNumber)}"></label>
                <label>Account Title<input class="field" name="jazzcashTitle" placeholder="Karachi Bouquet" value="${esc(settings.jazzcashTitle || settings.accountTitle || DEFAULT_PAYMENT_ACCOUNTS.jazzcash.accountTitle)}"></label>
              </div>
            </div>
            <div class="admin-payment-card">
              <div class="admin-payment-card-head">
                <img src="/payments/easypaisa.webp" alt="EasyPaisa" class="h-8 w-auto object-contain" width="608" height="134" />
                <span>EasyPaisa Mobile Wallet</span>
              </div>
              <div class="content-form-row">
                <label>EasyPaisa Account Number<input class="field tabular-nums" name="easypaisaNumber" inputmode="tel" placeholder="0316-1013991" value="${esc(settings.easypaisaNumber || DEFAULT_PAYMENT_ACCOUNTS.easypaisa.accountNumber)}"></label>
                <label>Account Title<input class="field" name="easypaisaTitle" placeholder="Karachi Bouquet" value="${esc(settings.easypaisaTitle || settings.accountTitle || DEFAULT_PAYMENT_ACCOUNTS.easypaisa.accountTitle)}"></label>
              </div>
            </div>
          </div>
        </details>
        <button class="admin-btn primary">Save settings</button>
      </form>`,
    );
    panel(
      "media",
      `<div class="hero-spec-card"><span class="material-symbols-outlined">view_carousel</span><div><strong>Homepage header slide sizes</strong><p><b>Desktop:</b> 1920 × 760px &nbsp;·&nbsp; <b>Mobile:</b> 1080 × 1350px</p><small>Use WebP. Keep important subject/text inside the center safe area because the website uses responsive cover cropping.</small></div></div><form class="media-upload" data-media-form><label>Media type<select class="field" name="bucket"><option value="product-media">Product image</option><option value="blog-media">Blog image</option></select></label><label>Choose image<input class="field" type="file" name="file" accept="image/jpeg,image/png,image/webp" required></label><button class="admin-btn primary">Upload image</button><p data-media-result></p></form>`,
    );
    const counts = Object.entries(
      state.analytics.reduce(
        (map, item) => (
          (map[item.event_name] = (map[item.event_name] || 0) + 1),
          map
        ),
        {},
      ),
    ).sort((a, b) => b[1] - a[1]);
    panel(
      "analytics",
      counts.length
        ? `<div class="analytics-grid">${counts.map(([name, count]) => `<article><strong>${count}</strong><span>${esc(name.replaceAll("_", " "))}</span></article>`).join("")}</div>`
        : empty("Analytics will appear after the live site receives activity."),
    );
  }
  const panel = (key, html) =>
      (panels.querySelector(`[data-pro-panel="${key}"]`).innerHTML = html),
    empty = (text) => `<div class="content-empty">${text}</div>`,
    row = (icon, title, copy, action = "") =>
      `<article class="pro-row"><span class="material-symbols-outlined">${icon}</span><div><strong>${title}</strong><small>${copy}</small></div><div>${action}</div></article>`;
  view.addEventListener("change", async (event) => {
    if (event.target.name === "theme") {
      const theme = STORE_THEMES.find((item) => item.id === event.target.value);
      if (theme) {
        applyStoreTheme(theme.id);
        const colourInput = view.querySelector('[data-settings-form] [name="primaryColor"]');
        if (colourInput) colourInput.value = theme.primary;
      }
      return;
    }
    if (event.target.name === "primaryColor") {
      applyStoreTheme("custom", event.target.value);
      return;
    }
    if (!event.target.dataset.proStatus) return;
    const resource = event.target.dataset.proStatus,
      id = event.target.dataset.id;
    try {
      if (db?.configured)
        await db.update(resource, id, { status: event.target.value });
      toast("Status updated.");
    } catch (error) {
      toast(error.message);
    }
  });
  view.addEventListener("click", async (event) => {
    const approve = event.target.closest("[data-review-approve]"),
      team = event.target.closest("[data-team-approve]"),
      remove = event.target.closest("[data-category-delete]");
    if (approve) {
      await db?.update("product_reviews", approve.dataset.reviewApprove, {
        approved: true,
      });
      await load();
    }
    if (team) {
      await db?.update("profiles", team.dataset.teamApprove, {
        approval: "approved",
      });
      await load();
    }
    if (remove) {
      const category = state.categories.find(
        (item) => item.id === remove.dataset.categoryDelete,
      );
      if (
        !category ||
        !(await window.requestAdminDelete({
          name: category.name,
          subject: "category",
        }))
      )
        return;
      if (db?.configured)
        await db.remove("categories", remove.dataset.categoryDelete);
      else {
        state.categories = state.categories.filter(
          (item) => item.id !== remove.dataset.categoryDelete,
        );
        saveLocal("kb_categories_v1", state.categories);
      }
      render();
      toast("Category permanently deleted.");
    }
  });
  view.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (event.target.matches("[data-category-form]")) {
      const name = new FormData(event.target).get("name"),
        category = {
          id: crypto.randomUUID(),
          name,
          slug: String(name)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
          enabled: true,
        };
      if (
        state.categories.some(
          (item) => item.name.trim().toLowerCase() === name.trim().toLowerCase(),
        )
      ) {
        toast("This category already exists.");
        return;
      }
      if (db?.configured) await db.save("categories", category);
      else {
        state.categories.push(category);
        saveLocal("kb_categories_v1", state.categories);
      }
      event.target.reset();
      await load();
    }
    if (event.target.matches("[data-settings-form]")) {
      const values = Object.fromEntries(new FormData(event.target));
      const selectedTheme = STORE_THEMES.find((theme) => theme.id === values.theme);
      if (selectedTheme) values.primaryColor = selectedTheme.primary;
      localStorage.setItem(
        "kb_global_settings_v1",
        JSON.stringify(values),
      );
      if (db?.configured)
        await db.save("settings", {
          key: "global",
          value: values,
          is_public: true,
        });
      toast("Website settings saved.");
    }
    if (event.target.matches("[data-media-form]")) {
      const data = new FormData(event.target),
        file = data.get("file"),
        bucket = data.get("bucket");
      if (!db?.configured) {
        toast("Connect Supabase before uploading media.");
        return;
      }
      const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}-${file.name.replace(/[^a-z0-9.]+/gi, "-")}`;
      await db.upload(bucket, file, path);
      event.target.querySelector("[data-media-result]").textContent =
        await db.publicUrl(bucket, path);
      toast("Image uploaded.");
    }
  });
  document
    .querySelector("[data-pro-backup]")
    .addEventListener("click", async () => {
      const backup = {
        version: 1,
        createdAt: new Date().toISOString(),
        localStorage: Object.fromEntries(
          Object.keys(localStorage)
            .filter((key) => key.startsWith("kb_"))
            .map((key) => [
              key,
              JSON.parse(localStorage.getItem(key) || "null"),
            ]),
        ),
      };
      if (db?.configured)
        for (const resource of [
          "products",
          "categories",
          "pages",
          "blogs",
          "events",
          "coming_soon",
          "orders",
          "payment_confirmations",
          "site_settings",
        ])
          backup[resource] = await db.list(resource).catch(() => []);
      const blob = new Blob([JSON.stringify(backup, null, 2)], {
          type: "application/json",
        }),
        link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `karachi-bouquet-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(link.href);
    });
  load().catch((error) => {
    console.error(error);
    toast("Business data could not be loaded.");
  });
})();
