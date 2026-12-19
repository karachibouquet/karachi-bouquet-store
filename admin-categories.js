import { DEFAULT_CATEGORIES } from "./catalog.js";
import { STORAGE_KEYS } from "./store-config.js";

const STORAGE_KEY = STORAGE_KEYS.categories;

const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>'"]/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[
        character
      ],
  );

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

let categories = read(STORAGE_KEY);
if (!categories.length) {
  categories = DEFAULT_CATEGORIES.map((item) => ({
    id: item.id,
    name: item.name,
    slug: item.slug,
    enabled: item.enabled,
  }));
}

function normalize(items) {
  const seen = new Set();
  return (items || [])
    .filter((item) => item?.name && item.enabled !== false)
    .filter((item) => {
      const key = item.name.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

function set(items) {
  const next = normalize(items);
  if (JSON.stringify(next) === JSON.stringify(categories)) return;
  categories = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
  document.dispatchEvent(new CustomEvent("karachibouquet:categories-updated"));
}

function options(selected = "") {
  const current = String(selected || "");
  const list = [...categories];
  if (current && !list.some((item) => item.name === current)) {
    list.push({ name: current });
  }
  return `<option value="">Select category</option>${list
    .map(
      (item) =>
        `<option value="${escapeHtml(item.name)}" ${item.name === current ? "selected" : ""}>${escapeHtml(item.name)}</option>`,
    )
    .join("")}`;
}

function populate(select, selected = select?.value || "") {
  if (!select) return;
  select.innerHTML = options(selected);
  select.value = selected;
}

window.KarachiBouquetCategories = {
  getAll: () => [...categories],
  set,
  options,
  populate,
};

document.addEventListener("karachibouquet:categories-updated", () =>
  document
    .querySelectorAll("select[data-managed-category]")
    .forEach((select) => populate(select)),
);

if (window.KarachiBouquetDB?.configured) {
  window.KarachiBouquetDB.list("categories", {
    order: { column: "sort_order", ascending: true },
  })
    .then(set)
    .catch(() => {});
}
