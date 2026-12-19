export const DEFAULT_CATEGORIES = [
  {
    id: "cat-money-bouquets",
    name: "Money Bouquets",
    slug: "money-bouquets",
    tagline: "Crisp PKR notes folded into regal floral arrangements",
    description:
      "Handcrafted Pakistani Rupee cash bouquets paired with fresh red or ivory roses, baby's breath, and emerald-gold luxury wrapping. Choose from PKR 50, 100, 500, 1,000, or 5,000 denominations for weddings, Eid, graduations, and birthdays in Karachi.",
    image: "/images/money-bouquet-royal.jpg",
    badge: "Most Popular",
    featured: true,
    enabled: true,
    sortOrder: 1,
    startingPrice: 4500,
  },
  {
    id: "cat-chocolate-bouquets",
    name: "Chocolate Bouquets",
    slug: "chocolate-bouquets",
    tagline: "Ferrero Rocher, Lindt & artisanal chocolate florals",
    description:
      "Decadent golden Ferrero Rocher truffles, imported chocolate bars, and fresh blush or ivory roses arranged by hand in signature forest green and gold wrap.",
    image: "/images/chocolate-bouquet-ferrero.jpg",
    badge: "Same-Day Karachi",
    featured: true,
    enabled: true,
    sortOrder: 2,
    startingPrice: 4200,
  },
  {
    id: "cat-snack-bouquets",
    name: "Snack Bouquets",
    slug: "snack-bouquets",
    tagline: "Curated crisps, hazelnut spreads & gourmet midnight treats",
    description:
      "Fun, bold, and memorable snack bouquets loaded with gourmet crisps, chocolate wafers, caramel popcorn, and mini hazelnut jars—ideal for birthdays, exam celebrations, and surprise deliveries across Karachi.",
    image: "/images/snack-bouquet-gourmet.jpg",
    badge: "Fan Favorite",
    featured: true,
    enabled: true,
    sortOrder: 3,
    startingPrice: 3800,
  },
  {
    id: "cat-custom-gifts",
    name: "Custom & Occasion Gifts",
    slug: "custom-gifts",
    tagline: "Bespoke Eid, Mehndi, Nikah & corporate gift hampers",
    description:
      "Tailor-made celebration gift boxes combining fresh blooms, premium chocolates, calligraphy gift cards, and custom keepsakes wrapped in Karachi Bouquet's signature emerald and antique gold palette.",
    image: "/images/custom-gift-hamper.jpg",
    badge: "Bespoke Atelier",
    featured: true,
    enabled: true,
    sortOrder: 4,
    startingPrice: 7500,
  },
];

export const DEFAULT_PRODUCTS = [
  {
    id: "kb-money-royal-roses",
    name: "Royal Emerald Money & Red Rose Bouquet",
    slug: "royal-emerald-money-red-rose-bouquet",
    sku: "KB-MB-001",
    category: "Money Bouquets",
    categorySlug: "money-bouquets",
    badge: "Best Seller",
    price: 7500,
    comparePrice: 8500,
    craftingFee: 2500,
    stock: 15,
    featured: true,
    newArrival: false,
    denominations: [50, 100, 500, 1000, 5000],
    options: [
      {
        name: "PKR Note Denomination",
        required: true,
        values: ["PKR 50 Notes", "PKR 100 Notes", "PKR 500 Notes", "PKR 1,000 Notes", "PKR 5,000 Notes"],
      },
      {
        name: "Note Count",
        required: true,
        values: ["20 Notes", "30 Notes", "50 Notes"],
      },
      {
        name: "Wrap Palette",
        required: false,
        values: ["Emerald & Gold", "Ivory & Gold", "Blush & Emerald"],
      },
    ],
    enabled: true,
    seoIndex: true,
    image: "/images/money-bouquet-royal.jpg",
    gallery: [
      "/images/money-bouquet-royal.jpg",
      "/images/hero-karachi-bouquet.jpg",
      "/images/money-bouquet-gold.jpg",
    ],
    imageAlt: "Royal Emerald Money and Red Rose Bouquet wrapped in forest green and gold paper",
    description:
      "<h2>Signature PKR Money & Fresh Rose Bouquet</h2><p>Our flagship handcrafted cash bouquet pairs crisp, freshly sourced Pakistani Rupee notes with velvety red roses and delicate white baby's breath, styled in matte deep emerald Korean wrap with antique gold edging.</p><ul><li>Zero glue or tape directly on currency notes—every note stays 100% crisp and usable</li><li>Choice of PKR 50, 100, 500, 1,000, or 5,000 denominations</li><li>Includes complimentary wax-sealed Karachi Bouquet greeting card</li><li>Same-day hand delivery across DHA, Clifton, PECHS, Gulshan &amp; North Nazimabad</li></ul>",
    seoTitle: "Royal Emerald Money & Red Rose Bouquet | Karachi Bouquet",
    metaDescription:
      "Order the Royal Emerald PKR Money & Red Rose Bouquet with same-day delivery in Karachi. Choose 50, 100, 500, 1000, or 5000 PKR notes.",
  },
  {
    id: "kb-money-golden-jubilee",
    name: "Golden Jubilee Ivory Rose Cash Bouquet",
    slug: "golden-jubilee-ivory-rose-cash-bouquet",
    sku: "KB-MB-002",
    category: "Money Bouquets",
    categorySlug: "money-bouquets",
    badge: "Wedding Favorite",
    price: 12500,
    comparePrice: 0,
    craftingFee: 3000,
    stock: 12,
    featured: true,
    newArrival: true,
    denominations: [100, 500, 1000, 5000],
    options: [
      {
        name: "PKR Note Denomination",
        required: true,
        values: ["PKR 100 Notes", "PKR 500 Notes", "PKR 1,000 Notes", "PKR 5,000 Notes"],
      },
      {
        name: "Note Count",
        required: true,
        values: ["20 Notes", "40 Notes", "60 Notes"],
      },
      {
        name: "Ribbon Accent",
        required: false,
        values: ["Forest Emerald Satin", "Champagne Gold Satin"],
      },
    ],
    enabled: true,
    seoIndex: true,
    image: "/images/money-bouquet-gold.jpg",
    gallery: [
      "/images/money-bouquet-gold.jpg",
      "/images/money-bouquet-royal.jpg",
      "/images/hero-karachi-bouquet.jpg",
    ],
    imageAlt: "Golden Jubilee Ivory Rose spiral cash bouquet wrapped in gold foil and emerald ribbon",
    description:
      "<h2>Spiral Banknote Bouquet with Ivory Roses</h2><p>Designed for Nikah, Walima, and milestone anniversaries, the Golden Jubilee bouquet fans crisp currency notes in a sculptural spiral framed by ivory roses, fresh eucalyptus, and metallic champagne gold wrap finished with a deep forest satin bow.</p><ul><li>Ideal for PKR 500, 1,000, and 5,000 high-value cash gifts</li><li>Protective transparent sleeves keep every banknote immaculate</li><li>Includes custom gold-foil message card</li></ul>",
    seoTitle: "Golden Jubilee Ivory Rose Cash Bouquet | Karachi Bouquet",
    metaDescription:
      "Luxury spiral PKR cash bouquet with ivory roses and champagne gold wrapping. Delivered fresh across Karachi.",
  },
  {
    id: "kb-money-budget-eidi",
    name: "Classic Eidi & Graduation Money Bouquet",
    slug: "classic-eidi-graduation-money-bouquet",
    sku: "KB-MB-003",
    category: "Money Bouquets",
    categorySlug: "money-bouquets",
    badge: "Same-Day Karachi",
    price: 4500,
    comparePrice: 5200,
    craftingFee: 2000,
    stock: 20,
    featured: false,
    newArrival: true,
    denominations: [50, 100, 500],
    options: [
      {
        name: "PKR Note Denomination",
        required: true,
        values: ["PKR 50 Notes", "PKR 100 Notes", "PKR 500 Notes"],
      },
      {
        name: "Note Count",
        required: true,
        values: ["20 Notes", "30 Notes", "50 Notes"],
      },
    ],
    enabled: true,
    seoIndex: true,
    image: "/images/hero-karachi-bouquet.jpg",
    gallery: [
      "/images/hero-karachi-bouquet.jpg",
      "/images/money-bouquet-royal.jpg",
      "/images/money-bouquet-gold.jpg",
    ],
    imageAlt: "Classic Eidi and Graduation PKR Money Bouquet with fresh crimson roses",
    description:
      "<h2>Thoughtful Cash Gift Bouquet for Eid &amp; Graduations</h2><p>A joyful, budget-friendly money bouquet crafted with crisp PKR 50, 100, or 500 notes folded like origami blossoms amidst fresh crimson roses and baby's breath.</p><ul><li>Popular choice for Eid Eidi, convocation days, and sibling birthdays</li><li>Ready for express same-day Karachi dispatch</li><li>Custom occasion topper &amp; greeting note included</li></ul>",
    seoTitle: "Classic Eidi & Graduation Money Bouquet | Karachi Bouquet",
    metaDescription:
      "Affordable PKR 50, 100, and 500 note money bouquets for Eid, graduations, and birthdays in Karachi.",
  },
  {
    id: "kb-choc-ferrero-blush",
    name: "Ferrero Rocher & Blush Rose Luxury Bouquet",
    slug: "ferrero-rocher-blush-rose-luxury-bouquet",
    sku: "KB-CB-001",
    category: "Chocolate Bouquets",
    categorySlug: "chocolate-bouquets",
    badge: "Best Seller",
    price: 6800,
    comparePrice: 7600,
    stock: 18,
    featured: true,
    newArrival: false,
    denominations: [],
    options: [
      {
        name: "Ferrero Rocher Count",
        required: true,
        values: ["16 Ferrero Rocher", "24 Ferrero Rocher", "36 Ferrero Rocher"],
      },
      {
        name: "Rose Palette",
        required: false,
        values: ["Blush Pink & Ivory", "Classic Red Roses", "All Ivory Roses"],
      },
    ],
    enabled: true,
    seoIndex: true,
    image: "/images/chocolate-bouquet-ferrero.jpg",
    gallery: [
      "/images/chocolate-bouquet-ferrero.jpg",
      "/images/chocolate-bouquet-bars.jpg",
      "/images/custom-gift-hamper.jpg",
    ],
    imageAlt: "Ferrero Rocher golden chocolate bouquet with fresh blush pink and cream roses",
    description:
      "<h2>Golden Ferrero Rocher Truffles &amp; Fresh Garden Roses</h2><p>Authentic imported Ferrero Rocher hazelnut truffles nestled between lush blush pink and ivory roses, wrapped in deep emerald gold-trimmed paper with a soft blush satin ribbon.</p><ul><li>100% original chilled-storage Ferrero Rocher chocolates</li><li>Fresh-cut Karachi florist roses hydrated for lasting bloom</li><li>Climate-safe courier delivery across Karachi</li></ul>",
    seoTitle: "Ferrero Rocher & Blush Rose Luxury Bouquet | Karachi Bouquet",
    metaDescription:
      "Send a luxury Ferrero Rocher and fresh blush rose chocolate bouquet anywhere in Karachi with same-day delivery.",
  },
  {
    id: "kb-choc-artisan-bars",
    name: "Artisan Dark & Truffle Chocolate Bouquet",
    slug: "artisan-dark-truffle-chocolate-bouquet",
    sku: "KB-CB-002",
    category: "Chocolate Bouquets",
    categorySlug: "chocolate-bouquets",
    badge: "Same-Day Karachi",
    price: 5400,
    comparePrice: 0,
    stock: 14,
    featured: true,
    newArrival: false,
    denominations: [],
    options: [
      {
        name: "Chocolate Selection",
        required: true,
        values: ["12 Assorted Bars & Truffles", "18 Assorted Bars & Truffles", "24 Grand Chocolate Mix"],
      },
      {
        name: "Chocolate Profile",
        required: false,
        values: ["Milk & Hazelnut Mix", "Rich Dark Chocolate", "Dairy Milk & KitKat Mix"],
      },
    ],
    enabled: true,
    seoIndex: true,
    image: "/images/chocolate-bouquet-bars.jpg",
    gallery: [
      "/images/chocolate-bouquet-bars.jpg",
      "/images/chocolate-bouquet-ferrero.jpg",
      "/images/snack-bouquet-gourmet.jpg",
    ],
    imageAlt: "Artisan dark chocolate bars, hazelnut wafers, and cream roses bouquet in emerald gold wrap",
    description:
      "<h2>Gourmet Chocolate Bars, Wafers &amp; Ivory Florals</h2><p>Packed with premium chocolate bars, crisp hazelnut wafers, and dusted cocoa truffles framed by ivory blooms and signature emerald-gold wrap.</p><ul><li>Customizable with Dairy Milk, Lindt, Toblerone, KitKat, or Ferrero</li><li>Hand-tied antique gold satin bow &amp; personalized card</li><li>Perfect for birthdays, apologies, and anniversary surprises</li></ul>",
    seoTitle: "Artisan Dark & Truffle Chocolate Bouquet | Karachi Bouquet",
    metaDescription:
      "Order an assorted gourmet chocolate bar and truffle bouquet in Karachi via instant WhatsApp checkout.",
  },
  {
    id: "kb-snack-midnight-gourmet",
    name: "Gourmet Midnight Snack & Treat Bouquet",
    slug: "gourmet-midnight-snack-treat-bouquet",
    sku: "KB-SB-001",
    category: "Snack Bouquets",
    categorySlug: "snack-bouquets",
    badge: "Best Seller",
    price: 4900,
    comparePrice: 5600,
    stock: 16,
    featured: true,
    newArrival: false,
    denominations: [],
    options: [
      {
        name: "Bouquet Size",
        required: true,
        values: ["Regular (10 Treats)", "Deluxe (16 Treats)", "Grand Party (24 Treats)"],
      },
      {
        name: "Craving Mix",
        required: true,
        values: ["Sweet & Savory Mix", "Spicy Crisps & Dips", "Chocolate & Wafer Lovers"],
      },
    ],
    enabled: true,
    seoIndex: true,
    image: "/images/snack-bouquet-gourmet.jpg",
    gallery: [
      "/images/snack-bouquet-gourmet.jpg",
      "/images/chocolate-bouquet-bars.jpg",
      "/images/custom-gift-hamper.jpg",
    ],
    imageAlt: "Gourmet midnight snack bouquet with kettle crisps, caramel popcorn, and hazelnut jars",
    description:
      "<h2>The Ultimate Snack Lover's Bouquet</h2><p>Skip predictable gifts and surprise them with a towering bouquet of kettle-cooked crisps, gourmet caramel popcorn, chocolate wafer bars, and mini hazelnut spread jars styled in deep emerald and gold foil.</p><ul><li>Freshly sealed snacks with long expiry dates</li><li>Optional custom snack swap requests via WhatsApp</li><li>Huge hit for university students, brothers, best friends &amp; movie nights</li></ul>",
    seoTitle: "Gourmet Midnight Snack & Treat Bouquet | Karachi Bouquet",
    metaDescription:
      "Handcrafted gourmet snack bouquet with crisps, popcorn, wafers, and hazelnut spreads delivered across Karachi.",
  },
  {
    id: "kb-snack-chai-cravings",
    name: "Karachi Chai & Crunch Celebration Bouquet",
    slug: "karachi-chai-crunch-celebration-bouquet",
    sku: "KB-SB-002",
    category: "Snack Bouquets",
    categorySlug: "snack-bouquets",
    badge: "New",
    price: 3800,
    comparePrice: 0,
    stock: 20,
    featured: false,
    newArrival: true,
    denominations: [],
    options: [
      {
        name: "Bouquet Size",
        required: true,
        values: ["Classic (8 Snacks)", "Loaded (14 Snacks)"],
      },
      {
        name: "Add-On Card",
        required: false,
        values: ["Birthday Card", "Congrats Card", "Just Because Card"],
      },
    ],
    enabled: true,
    seoIndex: true,
    image: "/images/snack-bouquet-gourmet.jpg",
    gallery: [
      "/images/snack-bouquet-gourmet.jpg",
      "/images/chocolate-bouquet-ferrero.jpg",
    ],
    imageAlt: "Karachi Chai and Crunch Snack Bouquet wrapped in forest green and gold",
    description:
      "<h2>Playful Crunch &amp; Sweet Treat Bouquet</h2><p>A vibrant mix of crispy savory bites, wafers, gourmet biscuits, and chocolate sticks curated for casual gifting, office thank-yous, and get-well-soon cheer.</p><ul><li>Handcrafted fresh per order in Karachi</li><li>Personalized message card included</li><li>Same-day delivery available before 6:00 PM PKT</li></ul>",
    seoTitle: "Karachi Chai & Crunch Celebration Bouquet | Karachi Bouquet",
    metaDescription:
      "Send a festive snack and treat bouquet across Karachi with easy WhatsApp ordering.",
  },
  {
    id: "kb-custom-royal-hamper",
    name: "Emerald Heritage Occasion Gift Box & Bouquet",
    slug: "emerald-heritage-occasion-gift-box-bouquet",
    sku: "KB-CG-001",
    category: "Custom & Occasion Gifts",
    categorySlug: "custom-gifts",
    badge: "Bespoke Luxury",
    price: 11500,
    comparePrice: 13000,
    stock: 10,
    featured: true,
    newArrival: true,
    denominations: [100, 500, 1000, 5000],
    options: [
      {
        name: "Occasion Theme",
        required: true,
        values: ["Wedding / Nikah", "Eid / Festive", "Birthday", "Anniversary / Corporate"],
      },
      {
        name: "Hamper Tier",
        required: true,
        values: ["Signature Box", "Royal Grand Box", "Box + Mini Money Bouquet"],
      },
    ],
    enabled: true,
    seoIndex: true,
    image: "/images/custom-gift-hamper.jpg",
    gallery: [
      "/images/custom-gift-hamper.jpg",
      "/images/chocolate-bouquet-ferrero.jpg",
      "/images/money-bouquet-gold.jpg",
    ],
    imageAlt: "Emerald Heritage velvet occasion gift box with fresh roses, Ferrero Rocher, roasted nuts, and wax-sealed letter",
    description:
      "<h2>Bespoke Velvet Keepsake Box with Fresh Blooms &amp; Treats</h2><p>An unforgettable presentation box crafted in deep forest green and gold filigree, pairing a fresh blush-and-ivory rose arrangement with Ferrero Rocher truffles, gourmet spiced nut jars, and a wax-sealed calligraphy envelope.</p><ul><li>Add cash envelope or mini money bouquet on request</li><li>Custom ribbon monogramming available for corporate &amp; wedding orders</li><li>White-glove delivery throughout Karachi</li></ul>",
    seoTitle: "Emerald Heritage Occasion Gift Box & Bouquet | Karachi Bouquet",
    metaDescription:
      "Luxury emerald and gold occasion gift box with fresh roses, Ferrero Rocher, and personalized wax-sealed card in Karachi.",
  },
];

export function getCategoryBySlug(slug = "") {
  const normalized = String(slug).trim().toLowerCase();
  return DEFAULT_CATEGORIES.find((item) => item.slug === normalized) || null;
}

export function categorySlugFromName(name = "") {
  const normalized = String(name).trim().toLowerCase();
  const matched = DEFAULT_CATEGORIES.find(
    (item) =>
      item.slug === normalized ||
      item.name.toLowerCase() === normalized ||
      (normalized.includes("money") && item.slug === "money-bouquets") ||
      (normalized.includes("chocolate") && item.slug === "chocolate-bouquets") ||
      (normalized.includes("snack") && item.slug === "snack-bouquets") ||
      ((normalized.includes("custom") || normalized.includes("occasion") || normalized.includes("gift")) &&
        item.slug === "custom-gifts"),
  );
  return (
    matched?.slug ||
    normalized.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  );
}
