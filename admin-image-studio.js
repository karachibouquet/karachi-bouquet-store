import "./admin-image-studio.css";

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const RATIO_PRESETS = {
  "1-1": { label: "1:1 (1080×1080)", width: 1080, height: 1080 },
  "4-5": { label: "4:5 (1080×1350)", width: 1080, height: 1350 },
  "4-3": { label: "4:3 (1200×900)", width: 1200, height: 900 },
  auto: { label: "Auto / Original", width: null, height: null },
};

async function processUploadImage(file, { ratio = "auto", fit = "contain" } = {}) {
  if (!file?.type.startsWith("image/")) throw new Error("Choose image files only.");
  if (file.size > 12 * 1024 * 1024) {
    throw new Error("Each source image must be smaller than 12MB.");
  }
  const bitmap = await createImageBitmap(file);
  const preset = RATIO_PRESETS[ratio] || RATIO_PRESETS.auto;
  let targetW = bitmap.width;
  let targetH = bitmap.height;

  if (preset.width && preset.height) {
    targetW = preset.width;
    targetH = preset.height;
  } else {
    const maxEdge = 1600;
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    targetW = Math.max(1, Math.round(bitmap.width * scale));
    targetH = Math.max(1, Math.round(bitmap.height * scale));
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const context = canvas.getContext("2d");
  context.fillStyle = "#FAF7F2";
  context.fillRect(0, 0, targetW, targetH);

  if (preset.width && preset.height && fit === "cover") {
    const srcRatio = bitmap.width / bitmap.height;
    const dstRatio = targetW / targetH;
    let sx = 0;
    let sy = 0;
    let sw = bitmap.width;
    let sh = bitmap.height;
    if (srcRatio > dstRatio) {
      sw = bitmap.height * dstRatio;
      sx = (bitmap.width - sw) / 2;
    } else {
      sh = bitmap.width / dstRatio;
      sy = (bitmap.height - sh) / 2;
    }
    context.drawImage(bitmap, sx, sy, sw, sh, 0, 0, targetW, targetH);
  } else if (preset.width && preset.height && fit === "contain") {
    const scale = Math.min(targetW / bitmap.width, targetH / bitmap.height);
    const dw = bitmap.width * scale;
    const dh = bitmap.height * scale;
    const dx = (targetW - dw) / 2;
    const dy = (targetH - dh) / 2;
    context.drawImage(bitmap, 0, 0, bitmap.width, bitmap.height, dx, dy, dw, dh);
  } else {
    context.drawImage(bitmap, 0, 0, targetW, targetH);
  }

  bitmap.close();
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.88),
  );
  return {
    file: new File([blob], `${slugify(file.name.replace(/\.[^.]+$/, ""))}.webp`, {
      type: "image/webp",
    }),
    width: targetW,
    height: targetH,
    ratio,
    fit,
  };
}

async function storeImage(file, folder, options) {
  const processed = await processUploadImage(file, options);
  if (!window.KarachiBouquetDB?.configured) {
    return {
      url: await fileToDataUrl(processed.file),
      width: processed.width,
      height: processed.height,
      ratio: processed.ratio,
      fit: processed.fit,
    };
  }
  const path = `${folder}/${crypto.randomUUID()}-${processed.file.name}`;
  await window.KarachiBouquetDB.upload("product-media", processed.file, path);
  return {
    url: window.KarachiBouquetDB.publicUrl("product-media", path),
    width: processed.width,
    height: processed.height,
    ratio: processed.ratio,
    fit: processed.fit,
  };
}

function ensureHidden(form, name) {
  let input = form.elements[name];
  if (!input) {
    input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    form.append(input);
  }
  return input;
}

function studioMarkup(multiple) {
  return `<section class="image-studio" data-image-studio>
    <div class="image-studio-head">
      <div>
        <strong>${multiple ? "Product Image Gallery" : "Upcoming Image"}</strong>
        <small>Cards auto-frame to 1:1 (1080×1080). Product Detail preserves your selected ratio &amp; fit cleanly.</small>
      </div>
      <div class="image-studio-controls">
        <label class="studio-select-wrap">Ratio
          <select data-studio-ratio>
            <option value="auto" selected>Auto / Original</option>
            <option value="1-1">1:1 (1080×1080)</option>
            <option value="4-5">4:5 (Portrait)</option>
            <option value="4-3">4:3 (Landscape)</option>
          </select>
        </label>
        <label class="studio-select-wrap">Fit
          <select data-studio-fit>
            <option value="contain" selected>Contain</option>
            <option value="cover">Cover</option>
          </select>
        </label>
        <label class="admin-btn primary"><span class="material-symbols-outlined">add_photo_alternate</span>${multiple ? "Upload images" : "Upload image"}<input type="file" accept="image/*" ${multiple ? "multiple" : ""} data-studio-upload></label>
      </div>
    </div>
    <div class="image-studio-list" data-studio-list></div>
    <p class="image-studio-empty" data-studio-empty>Upload ${multiple ? "one or more product images" : "an upcoming image"}. Alt text and image slug are required.</p>
  </section>`;
}

function mount(form, initialItems, { multiple, folder }) {
  form.querySelector("[data-image-studio]")?.remove();
  const imageInput = form.elements.image;
  imageInput.required = false;
  const imageAltInput = ensureHidden(form, "imageAlt");
  const imageSlugInput = ensureHidden(form, "imageSlug");
  const galleryInput = multiple ? form.elements.gallery : null;
  const galleryMetaInput = multiple ? ensureHidden(form, "galleryMeta") : null;
  imageInput.closest("label")?.setAttribute("hidden", "");
  galleryInput?.closest("label")?.setAttribute("hidden", "");
  const visibleAlt = form.querySelector('label:has([name="imageAlt"])');
  visibleAlt?.setAttribute("hidden", "");

  const anchor = multiple
    ? form.querySelector('[data-form-panel="details"] .product-advanced')
    : imageInput.closest("label");
  anchor.insertAdjacentHTML("beforebegin", studioMarkup(multiple));
  const studio = anchor.previousElementSibling;
  const list = studio.querySelector("[data-studio-list]");
  const ratioSelect = studio.querySelector("[data-studio-ratio]");
  const fitSelect = studio.querySelector("[data-studio-fit]");
  let items = initialItems.filter((item) => item?.url);

  const sync = () => {
    const primary = items.find((item) => item.primary) || items[0];
    if (items.length && !items.some((item) => item.primary)) items[0].primary = true;
    imageInput.value = primary?.url || "";
    imageAltInput.value = primary?.alt || "";
    imageSlugInput.value = primary?.slug || "";
    if (galleryInput) {
      galleryInput.value = items
        .filter((item) => item !== primary)
        .map((item) => item.url)
        .join("\n");
    }
    if (galleryMetaInput) galleryMetaInput.value = JSON.stringify(items);
  };

  const render = () => {
    studio.querySelector("[data-studio-empty]").hidden = items.length > 0;
    list.innerHTML = items
      .map(
        (item, index) => {
          const itemFit = item.fit === "cover" ? "cover" : "contain";
          const dimsLabel =
            item.width && item.height
              ? `${item.width} × ${item.height}`
              : (RATIO_PRESETS[item.ratio]?.label || "Original");
          return `<article class="image-studio-card" data-studio-index="${index}">
          <img src="${item.url}" alt="${item.alt || "Image preview"}" style="object-fit:${itemFit};">
          <div class="image-studio-fields">
            <label>Alt text<input type="text" value="${String(item.alt || "").replaceAll('"', "&quot;")}" data-image-alt required maxlength="125" placeholder="Describe the image for accessibility"></label>
            <label>Image slug<input type="text" value="${String(item.slug || "").replaceAll('"', "&quot;")}" data-image-slug required maxlength="100" placeholder="product-front-view"></label>
          </div>
          <div class="image-studio-actions">
            ${multiple ? `<label><input type="radio" name="studioPrimary" ${item.primary ? "checked" : ""} data-image-primary>Primary</label>` : ""}
            <span class="image-size-badge">${dimsLabel} · ${itemFit}</span>
            <button type="button" data-image-remove title="Remove image"><span class="material-symbols-outlined">delete</span></button>
          </div>
        </article>`;
        },
      )
      .join("");
    sync();
  };

  list.addEventListener("input", (event) => {
    const index = Number(event.target.closest("[data-studio-index]")?.dataset.studioIndex);
    if (!Number.isInteger(index)) return;
    if (event.target.matches("[data-image-alt]")) items[index].alt = event.target.value;
    if (event.target.matches("[data-image-slug]")) {
      items[index].slug = slugify(event.target.value);
    }
    if (event.target.matches("[data-image-primary]")) {
      items.forEach((item, itemIndex) => (item.primary = itemIndex === index));
    }
    sync();
  });

  list.addEventListener("click", (event) => {
    const remove = event.target.closest("[data-image-remove]");
    if (!remove) return;
    const index = Number(remove.closest("[data-studio-index]").dataset.studioIndex);
    items.splice(index, 1);
    if (items.length && !items.some((item) => item.primary)) items[0].primary = true;
    render();
  });

  studio.querySelector("[data-studio-upload]").addEventListener("change", async (event) => {
    const files = [...event.target.files];
    if (!files.length) return;
    const uploadOpts = {
      ratio: ratioSelect?.value || "auto",
      fit: fitSelect?.value || "contain",
    };
    try {
      window.toast?.(`Optimizing ${files.length} image${files.length > 1 ? "s" : ""}…`);
      const uploaded = [];
      for (const file of multiple ? files : files.slice(0, 1)) {
        const baseSlug = slugify(file.name.replace(/\.[^.]+$/, ""));
        const stored = await storeImage(file, folder, uploadOpts);
        uploaded.push({
          url: stored.url,
          width: stored.width,
          height: stored.height,
          ratio: stored.ratio,
          fit: stored.fit,
          alt: "",
          slug: baseSlug,
          primary: false,
        });
      }
      items = multiple ? [...items, ...uploaded] : uploaded;
      if (!items.some((item) => item.primary) && items[0]) items[0].primary = true;
      render();
      window.toast?.("Image ready. Add alt text and slug, then save.");
    } catch (error) {
      window.toast?.(error.message || "Image upload failed.");
    } finally {
      event.target.value = "";
    }
  });

  render();
  return {
    validate() {
      sync();
      if (!items.length) {
        window.toast?.("Upload at least one image.");
        return false;
      }
      const missing = items.find((item) => !item.alt?.trim() || !item.slug?.trim());
      if (missing) {
        window.toast?.("Every uploaded image needs alt text and an image slug.");
        return false;
      }
      return true;
    },
    getItems: () => items,
  };
}

let productStudio = null;
let upcomingStudio = null;

function initProductStudio(form, product) {
  const existing = Array.isArray(product?.galleryMeta) && product.galleryMeta.length
    ? product.galleryMeta.map((item) => ({ ...item }))
    : [
        product?.image && {
          url: product.image,
          alt: product.imageAlt || product.name || "",
          slug: product.imageSlug || slugify(product.name || "product-image"),
          primary: true,
        },
        ...(product?.gallery || [])
          .filter((url) => url && url !== product?.image)
          .map((url, index) => ({
            url,
            alt: `${product?.name || "Product"} view ${index + 2}`,
            slug: `${slugify(product?.name || "product")}-${index + 2}`,
            primary: false,
          })),
      ].filter(Boolean);
  productStudio = mount(form, existing, { multiple: true, folder: "products" });
}

function initUpcomingStudio(form, item) {
  const existing = item?.image
    ? [{ url: item.image, alt: item.imageAlt || item.name || "", slug: item.imageSlug || slugify(item.name || "upcoming-image"), primary: true }]
    : [];
  upcomingStudio = mount(form, existing, { multiple: false, folder: "upcoming" });
}

window.KarachiBouquetImageStudio = {
  initProductStudio,
  initUpcomingStudio,
  validateProduct: () => (productStudio ? productStudio.validate() : true),
  validateUpcoming: () => (upcomingStudio ? upcomingStudio.validate() : true),
};
