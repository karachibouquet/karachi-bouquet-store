import { KARACHI_DELIVERY_AREAS, STORE_BRAND, formatPKR } from "./store-config.js";

const clean = (value, max = 240) =>
  String(value ?? "")
    .replace(/[<>\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

export const money = (value) => formatPKR(value);

export function formatBouquetPrice(price) {
  const num = Number(price);
  if (!num || num <= 0) return "Custom Quote";
  return formatPKR(num);
}

export function productOptions(product) {
  const configured = Array.isArray(product?.options) ? product.options : [];
  return configured
    .map((option) => ({
      name: clean(option.name, 48),
      required: option.required !== false,
      values: [
        ...new Set(
          (option.values || [])
            .map((value) => clean(value, 60))
            .filter(Boolean),
        ),
      ],
    }))
    .filter((option) => option.name && option.values.length);
}

function parseMoneyBouquetBreakdown(product, selections = {}) {
  if (!product) return null;
  const denomRaw = selections["PKR Note Denomination"] || "";
  const countRaw = selections["Note Count"] || "";
  const denomMatch = denomRaw.match(/([\d,]+)/);
  const countMatch = countRaw.match(/(\d+)/);
  if (!denomMatch || !countMatch) return null;
  const denomination = Number(denomMatch[1].replace(/,/g, ""));
  const noteCount = Number(countMatch[1]);
  if (!denomination || !noteCount) return null;
  const cashTotal = denomination * noteCount;
  const craftingFee = Math.max(0, Number(product.craftingFee ?? 2500));
  return {
    denomination,
    noteCount,
    cashTotal,
    craftingFee,
    unitTotal: cashTotal + craftingFee,
  };
}

export function resolveKarachiArea(areaValue = "") {
  const normalized = clean(areaValue, 120).toLowerCase();
  if (!normalized) return null;
  return (
    KARACHI_DELIVERY_AREAS.find(
      (area) =>
        area.id.toLowerCase() === normalized ||
        area.label.toLowerCase() === normalized,
    ) || null
  );
}

export function deliveryQuote(areaValue, settings = {}) {
  const matchedArea = resolveKarachiArea(areaValue);
  if ((settings.deliveryMode || "separate") === "free") {
    return {
      known: true,
      amount: 0,
      label: matchedArea
        ? `Free Karachi Delivery (${matchedArea.label})`
        : "Free Karachi Delivery",
      eta: matchedArea?.eta || "Same-day Karachi",
    };
  }
  if (settings.deliveryMode === "included") {
    return {
      known: true,
      amount: 0,
      label: "Delivery Included",
      eta: matchedArea?.eta || "Same-day Karachi",
    };
  }
  if (matchedArea) {
    return {
      known: true,
      amount: matchedArea.fee,
      label: `${matchedArea.label} (${matchedArea.eta})`,
      eta: matchedArea.eta,
    };
  }
  const normalized = clean(areaValue, 80).toLowerCase();
  const rules = Array.isArray(settings.deliveryRules)
    ? settings.deliveryRules
    : [];
  const matchedRule = rules.find((rule) =>
    (rule.cities || []).some(
      (entry) => clean(entry, 80).toLowerCase() === normalized,
    ),
  );
  if (matchedRule) {
    return {
      known: true,
      amount: Math.max(0, Number(matchedRule.fee || 0)),
      label: matchedRule.label || "Karachi Delivery",
      eta: "Same-day Karachi",
    };
  }
  if (Number(settings.deliveryFee) > 0 && normalized) {
    return {
      known: true,
      amount: Number(settings.deliveryFee),
      label: "Karachi Express Delivery",
      eta: "Same-day Karachi",
    };
  }
  return {
    known: false,
    amount: 0,
    label: "Select Karachi delivery area",
    eta: "Confirmed on WhatsApp",
  };
}

export function calculateOrder({
  product,
  quantity = 1,
  selections = {},
  deliveryArea = "",
  settings = {},
  offer = null,
}) {
  const qty = Math.max(1, Number(quantity || 1));
  const cashBreakdown = parseMoneyBouquetBreakdown(product, selections);
  const unitPrice = cashBreakdown
    ? cashBreakdown.unitTotal
    : Math.max(0, Number(product?.price || 0));
  const subtotal = unitPrice * qty;
  const rawDiscount = !offer
    ? 0
    : offer.discountType === "fixed"
      ? Number(offer.discountValue || 0)
      : subtotal * (Number(offer.discountValue || 0) / 100);
  const discount = Math.max(0, Math.min(subtotal, rawDiscount));
  const delivery = deliveryQuote(deliveryArea, settings);
  const payable = delivery.known ? subtotal - discount + delivery.amount : subtotal - discount;
  return {
    product,
    quantity: qty,
    selections,
    cashBreakdown,
    unitPrice,
    subtotal,
    discount,
    delivery,
    payable,
    offer,
  };
}

export function validateOrder({ product, quantity, selections, customer }) {
  const errors = {};
  productOptions(product).forEach((option) => {
    if (option.required && !selections?.[option.name]) {
      errors[`option:${option.name}`] = `Please select ${option.name}.`;
    }
  });

  if (Number(quantity) < 1) {
    errors.quantity = "Please choose a quantity of at least 1.";
  }
  if (clean(customer?.name, 80).length < 2) {
    errors.name = "Enter sender or recipient full name.";
  }
  const phone = clean(customer?.mobile, 30).replace(/[\s()-]/g, "");
  if (!/^\+?\d{10,15}$/.test(phone)) {
    errors.mobile = "Enter a valid WhatsApp number (e.g. 0300-1234567).";
  }
  if (!clean(customer?.deliveryArea, 120)) {
    errors.deliveryArea = "Select a Karachi delivery area.";
  }
  if (!clean(customer?.deliveryDate, 50)) {
    errors.deliveryDate = "Choose your preferred delivery date.";
  }
  if (clean(customer?.address, 300).length < 6) {
    errors.address = "Enter complete Karachi house/flat, street & landmark.";
  }
  if (!clean(customer?.payment, 80)) {
    errors.payment = "Select a payment method.";
  }
  return errors;
}

export function createOrderId() {
  const time = Date.now().toString(36).slice(-5).toUpperCase();
  const random = crypto
    .getRandomValues(new Uint16Array(1))[0]
    .toString(36)
    .padStart(3, "0")
    .slice(-3)
    .toUpperCase();
  return `${STORE_BRAND.orderPrefix}-${time}${random}`;
}

export function buildOrderMessage({ id, quote, customer, productUrl }) {
  const bouquetName = clean(
    quote?.product?.name || customer?.bouquetName || "Custom Bouquet",
    120,
  );
  const selectedEntries = Object.entries(quote?.selections || {}).filter(
    ([, value]) => Boolean(value),
  );
  const areaObj = resolveKarachiArea(customer?.deliveryArea);
  const areaLabel = areaObj
    ? areaObj.label
    : clean(customer?.deliveryArea || "Karachi", 100);
  const giftMessage = clean(customer?.giftMessage || "", 300);
  const notes = clean(customer?.note || "", 300);

  const lines = [
    `*${STORE_BRAND.name} — New Bouquet Order*`,
    id ? `*Order Ref:* #${clean(id, 24)}` : "",
    "-----------------------------------------",
    `*Bouquet:* ${bouquetName}`,
    quote?.product?.sku ? `*SKU:* ${clean(quote.product.sku, 40)}` : "",
    ...selectedEntries.map(
      ([label, value]) => `*${clean(label, 48)}:* ${clean(value, 80)}`,
    ),
    quote?.cashBreakdown
      ? `*Cash Inside Bouquet:* ${formatPKR(quote.cashBreakdown.cashTotal)} (${quote.cashBreakdown.noteCount} × PKR ${quote.cashBreakdown.denomination.toLocaleString("en-PK")})`
      : "",
    quote?.cashBreakdown
      ? `*Crafting & Fresh Florals:* ${formatPKR(quote.cashBreakdown.craftingFee)}`
      : "",
    `*Quantity:* ${quote?.quantity || 1}`,
    giftMessage ? `*Gift Card Message:* "${giftMessage}"` : `*Gift Card Message:* None`,
    "-----------------------------------------",
    `*Delivery Date:* ${clean(customer?.deliveryDate || "Earliest Available", 50)}`,
    customer?.deliverySlot
      ? `*Delivery Slot:* ${clean(customer.deliverySlot, 60)}`
      : "",
    `*Karachi Area:* ${areaLabel}`,
    `*Recipient / Client:* ${clean(customer?.name || "Customer", 80)}`,
    `*WhatsApp / Phone:* ${clean(customer?.mobile || "N/A", 30)}`,
    customer?.address
      ? `*Delivery Address:* ${clean(customer.address, 300)}`
      : "",
    notes ? `*Special Instructions:* ${notes}` : "",
    "-----------------------------------------",
    `*Bouquet Subtotal:* ${formatPKR(quote?.subtotal || 0)}`,
    quote?.discount > 0
      ? `*Promo Discount:* -${formatPKR(quote.discount)}`
      : "",
    `*Karachi Delivery:* ${quote?.delivery?.known ? (quote.delivery.amount === 0 ? "Free" : formatPKR(quote.delivery.amount)) : "To be confirmed"}`,
    `*Total Payable:* ${formatPKR(quote?.payable || quote?.subtotal || 0)}`,
    customer?.payment
      ? `*Payment Method:* ${clean(customer.payment, 80)}`
      : "",
    productUrl ? `*Product Link:* ${clean(productUrl, 300)}` : "",
    "",
    `Assalam-o-Alaikum Karachi Bouquet! Please confirm availability and payment details for this order.`,
  ];

  return lines.filter(Boolean).join("\n");
}

export function configuredWhatsApp(settings = {}, fallback = "") {
  return clean(settings.whatsapp || fallback, 30).replace(/\D/g, "");
}
