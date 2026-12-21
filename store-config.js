export const STORE_BRAND = Object.freeze({
  name: "Karachi Bouquet",
  shortName: "Karachi Bouquet",
  tagline: "Handcrafted Money, Chocolate & Snack Bouquets Delivered Across Karachi",
  city: "Karachi",
  country: "Pakistan",
  currency: "PKR",
  currencySymbol: "PKR",
  locale: "en-PK",
  orderPrefix: "KB",
  supportHours: "10:00 AM – 11:00 PM PKT (Daily)",
  sameDayCutoff: "6:00 PM PKT",
});

export const STORAGE_KEYS = Object.freeze({
  inventory: "kb_inventory_v1",
  categories: "kb_categories_v1",
  pages: "kb_pages_v1",
  events: "kb_events_v1",
  comingSoon: "kb_coming_v1",
  blogs: "kb_blogs_v1",
  orders: "kb_orders_v1",
  payments: "kb_payments_v1",
  reviews: "kb_reviews_v1",
  users: "kb_users_v1",
  session: "kb_session_v1",
  settings: "kb_global_settings_v1",
  analytics: "kb_analytics_v1",
  integrations: "kb_integrations_v1",
  consent: "kb_consent_v1",
  attribution: "kb_attribution_v1",
  sessionId: "kb_sid",
});

export const KARACHI_DELIVERY_AREAS = Object.freeze([
  { id: "dha-clifton", label: "DHA Phases 1–8 & Clifton", fee: 350, eta: "2–4 hours (Same-day)" },
  { id: "pechs-bahadurabad", label: "PECHS, Bahadurabad & Tariq Road", fee: 300, eta: "2–4 hours (Same-day)" },
  { id: "gulshan-johar", label: "Gulshan-e-Iqbal & Gulistan-e-Johar", fee: 300, eta: "2–4 hours (Same-day)" },
  { id: "north-nazimabad", label: "North Nazimabad & Federal B Area", fee: 350, eta: "3–5 hours (Same-day)" },
  { id: "kda-karsaz", label: "KDA Scheme 1, Karsaz & Tipu Sultan", fee: 300, eta: "2–4 hours (Same-day)" },
  { id: "malir-cantt", label: "Malir Cantt & Model Colony", fee: 450, eta: "3–5 hours (Same-day)" },
  { id: "shahrah-e-faisal", label: "Shahrah-e-Faisal, Nursery & Saddar", fee: 300, eta: "2–4 hours (Same-day)" },
  { id: "korangi-landhi", label: "Korangi, Defence View & Qayyumabad", fee: 400, eta: "3–5 hours (Same-day)" },
  { id: "bahria-town", label: "Bahria Town Karachi", fee: 850, eta: "Next-day / Scheduled" },
  { id: "other-karachi", label: "Other Karachi Area (Confirm on WhatsApp)", fee: 400, eta: "Confirmed on WhatsApp" },
]);

export const PAYMENT_METHODS = Object.freeze([
  "Cash on Delivery (Karachi — up to PKR 15,000)",
  "Bank Transfer (Meezan / HBL / IBFT)",
  "JazzCash",
  "EasyPaisa",
  "SadaPay / NayaPay",
]);

export const PKR_DENOMINATIONS = Object.freeze([50, 100, 500, 1000, 5000]);

/**
 * Configurable payment accounts (EasyPaisa, JazzCash, Meezan Bank).
 * Update defaults here or override live via Admin -> Business Center -> Settings.
 */
export const DEFAULT_PAYMENT_ACCOUNTS = Object.freeze({
  meezanBank: Object.freeze({
    id: "meezan-bank",
    label: "Meezan Bank (IBFT / Raast)",
    logo: "/payments/meezan-bank.webp",
    logoAlt: "Meezan Bank",
    accountTitle: "Karachi Bouquet",
    accountNumber: "0101-0100000000",
    iban: "PK00MEZN0001010100000000",
    branch: "Karachi Main Branch (Confirm on WhatsApp before transfer)",
    note: "Instant IBFT & Raast transfer accepted from any Pakistani bank.",
  }),
  jazzcash: Object.freeze({
    id: "jazzcash",
    label: "JazzCash",
    logo: "/payments/jazzcash.webp",
    logoAlt: "JazzCash",
    accountTitle: "Karachi Bouquet",
    accountNumber: "0316-1013991",
    note: "Instant mobile wallet & Raast transfer for same-day Karachi dispatch.",
  }),
  easypaisa: Object.freeze({
    id: "easypaisa",
    label: "EasyPaisa",
    logo: "/payments/easypaisa.webp",
    logoAlt: "EasyPaisa",
    accountTitle: "Karachi Bouquet",
    accountNumber: "0316-1013991",
    note: "Fast EasyPaisa wallet transfer for express & midnight gift deliveries.",
  }),
});

export function getPaymentAccounts() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || "{}") || {};
  } catch {
    saved = {};
  }
  const clean = (val, fallback) => {
    const str = String(val ?? "").trim();
    return str || fallback;
  };
  return {
    meezanBank: {
      ...DEFAULT_PAYMENT_ACCOUNTS.meezanBank,
      accountTitle: clean(
        saved.meezanTitle || saved.accountTitle,
        DEFAULT_PAYMENT_ACCOUNTS.meezanBank.accountTitle,
      ),
      accountNumber: clean(
        saved.meezanAccountNumber,
        DEFAULT_PAYMENT_ACCOUNTS.meezanBank.accountNumber,
      ),
      iban: clean(saved.meezanIban, DEFAULT_PAYMENT_ACCOUNTS.meezanBank.iban),
      branch: clean(saved.meezanBranch, DEFAULT_PAYMENT_ACCOUNTS.meezanBank.branch),
    },
    jazzcash: {
      ...DEFAULT_PAYMENT_ACCOUNTS.jazzcash,
      accountTitle: clean(
        saved.jazzcashTitle || saved.accountTitle,
        DEFAULT_PAYMENT_ACCOUNTS.jazzcash.accountTitle,
      ),
      accountNumber: clean(
        saved.jazzcashNumber,
        DEFAULT_PAYMENT_ACCOUNTS.jazzcash.accountNumber,
      ),
    },
    easypaisa: {
      ...DEFAULT_PAYMENT_ACCOUNTS.easypaisa,
      accountTitle: clean(
        saved.easypaisaTitle || saved.accountTitle,
        DEFAULT_PAYMENT_ACCOUNTS.easypaisa.accountTitle,
      ),
      accountNumber: clean(
        saved.easypaisaNumber,
        DEFAULT_PAYMENT_ACCOUNTS.easypaisa.accountNumber,
      ),
    },
  };
}

/**
 * Configurable leadership profiles shown on the About page.
 * Update names, phone numbers, WhatsApp numbers, bios, portraits, and social URLs here.
 */
export const LEADERSHIP_TEAM = Object.freeze([
  {
    id: "owner",
    role: "Founder & Owner",
    name: "M. Ammar Hamza",
    bio: "Leads Karachi Bouquet's design direction, banknote-safe folding standards, and bespoke wedding and corporate gifting concepts across Karachi.",
    phoneDisplay: "+92 316 1013991",
    phoneHref: "tel:+923161013991",
    whatsappNumber: "923161013991",
    whatsappText: "Assalam-o-Alaikum, I would like to connect with the Owner of Karachi Bouquet regarding a custom order.",
    image: "/images/leader-owner.jpg",
    imageAlt: "Founder and Owner of Karachi Bouquet inside the emerald and gold floral studio",
    socials: {
      instagram: "https://instagram.com/karachibouquet",
      facebook: "https://facebook.com/karachibouquet",
      linkedin: "https://linkedin.com",
    },
  },
  {
    id: "manager",
    role: "Studio & Operations Manager",
    name: "Operations Lead — Karachi Studio",
    bio: "Oversees daily floristry prep, chilled chocolate quality checks, pre-dispatch WhatsApp photo approvals, and on-time rider coordination across all Karachi areas.",
    phoneDisplay: "+92 316 1013991",
    phoneHref: "tel:+923161013991",
    whatsappNumber: "923161013991",
    whatsappText: "Assalam-o-Alaikum, I would like to coordinate delivery and order timing with the Karachi Bouquet Studio Manager.",
    image: "/images/leader-manager.jpg",
    imageAlt: "Studio and Operations Manager of Karachi Bouquet coordinating bouquet orders",
    socials: {
      instagram: "https://instagram.com/karachibouquet",
      facebook: "https://facebook.com/karachibouquet",
      linkedin: "https://linkedin.com",
    },
  },
]);

export function formatPKR(amount) {
  const num = Math.round(Number(amount || 0));
  return `PKR ${num.toLocaleString("en-PK")}`;
}
