import { DatabaseSync } from "node:sqlite";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "solene.db");

let dbInstance: DatabaseSync | null = null;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  const hash = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (hash.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(hash, keyBuf);
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  initializeSchema(db);
  seedIfEmpty(db);

  dbInstance = db;
  return db;
}

function initializeSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      short_description TEXT NOT NULL,
      description TEXT NOT NULL,
      price_pkr INTEGER NOT NULL,
      discount_price_pkr INTEGER,
      category_slug TEXT NOT NULL,
      skin_types TEXT NOT NULL DEFAULT '[]',
      ingredients TEXT NOT NULL DEFAULT '',
      benefits TEXT NOT NULL DEFAULT '[]',
      how_to_use TEXT NOT NULL DEFAULT '',
      size_label TEXT NOT NULL DEFAULT '',
      stock_qty INTEGER NOT NULL DEFAULT 0,
      images TEXT NOT NULL DEFAULT '[]',
      is_bestseller INTEGER NOT NULL DEFAULT 0,
      is_featured INTEGER NOT NULL DEFAULT 0,
      rating_avg REAL NOT NULL DEFAULT 4.8,
      review_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      customer_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      title TEXT NOT NULL DEFAULT '',
      comment TEXT NOT NULL,
      is_verified INTEGER NOT NULL DEFAULT 1,
      is_approved INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      default_address TEXT NOT NULL DEFAULT '',
      default_city TEXT NOT NULL DEFAULT '',
      default_postal_code TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      user_id INTEGER,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      postal_code TEXT NOT NULL DEFAULT '',
      order_notes TEXT NOT NULL DEFAULT '',
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'Pending',
      order_status TEXT NOT NULL DEFAULT 'Pending',
      subtotal_pkr INTEGER NOT NULL,
      discount_pkr INTEGER NOT NULL DEFAULT 0,
      delivery_fee_pkr INTEGER NOT NULL DEFAULT 0,
      total_pkr INTEGER NOT NULL,
      coupon_code TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER,
      product_name TEXT NOT NULL,
      product_image TEXT NOT NULL DEFAULT '',
      unit_price_pkr INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      line_total_pkr INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      discount_type TEXT NOT NULL CHECK(discount_type IN ('percent', 'fixed')),
      discount_value INTEGER NOT NULL,
      min_order_pkr INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      usage_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seedIfEmpty(db: DatabaseSync) {
  const catCount = (db.prepare("SELECT COUNT(*) as c FROM categories").get() as { c: number }).c;
  if (catCount === 0) {
    const insertCat = db.prepare(
      "INSERT INTO categories (name, slug, description, image_url, display_order) VALUES (?, ?, ?, ?, ?)"
    );
    const categories = [
      ["Face Wash", "face-wash", "Gentle botanical cleansers that lift impurities without stripping moisture.", "/images/prod-cleanser.svg", 1],
      ["Face Serums", "face-serums", "Concentrated elixirs crafted to hydrate, brighten appearance, and nourish.", "/images/prod-serum.jpg", 2],
      ["Moisturizers", "moisturizers", "Velvety barrier-supporting creams for lasting softness and suppleness.", "/images/prod-moisturizer.svg", 3],
      ["Sunscreens", "sunscreens", "Weightless daily UV protection with a soft, invisible satin finish.", "/images/prod-sunscreen.svg", 4],
      ["Face Masks", "face-masks", "Weekly clay and botanical rituals to refresh and pamper tired skin.", "/images/prod-mask.svg", 5],
      ["Body Lotions", "body-lotions", "Silky, fast-absorbing body care infused with plant oils and shea.", "/images/prod-bodylotion.svg", 6],
      ["Toners", "toners", "Balancing floral and hydrating essences to prep skin for serums.", "/images/prod-toner.jpg", 7],
      ["Skincare Bundles", "skincare-bundles", "Curated multi-step rituals at thoughtful savings for complete care.", "/images/prod-bundle.svg", 8],
    ];
    for (const c of categories) {
      insertCat.run(...c);
    }
  }

  const prodCount = (db.prepare("SELECT COUNT(*) as c FROM products").get() as { c: number }).c;
  if (prodCount === 0) {
    const insertProd = db.prepare(`
      INSERT INTO products (
        name, slug, short_description, description, price_pkr, discount_price_pkr,
        category_slug, skin_types, ingredients, benefits, how_to_use, size_label,
        stock_qty, images, is_bestseller, is_featured, rating_avg, review_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const products = [
      [
        "Botanical Cloud Gel Cleanser",
        "botanical-cloud-gel-cleanser",
        "pH-balanced chamomile & oat amino cleanser for a soft, refreshed complexion.",
        "A cushiony, sulfate-free gel cleanser formulated with Roman chamomile, colloidal oat extract, and panthenol. It gently removes daily buildup, excess oil, and light makeup while leaving your skin feeling calm, supple, and hydrated.",
        2450,
        2150,
        "face-wash",
        JSON.stringify(["Normal", "Dry", "Sensitive", "Combination"]),
        "Aqua, Sodium Cocoyl Isethionate, Glycerin, Avena Sativa (Oat) Kernel Extract, Chamomilla Recutita (Matricaria) Flower Extract, Panthenol, Allantoin, Tocopherol.",
        JSON.stringify([
          "Gently cleanses without tightness or dryness",
          "Supports a balanced, comfortable skin barrier",
          "Leaves skin feeling soft, calm, and refreshed",
          "Fragrance-minimal formula suitable for daily AM/PM use"
        ]),
        "Massage 1–2 pumps onto damp face and neck for 30–45 seconds in gentle circular motions. Rinse thoroughly with lukewarm water and pat dry.",
        "150 ml / 5.0 fl oz",
        42,
        JSON.stringify(["/images/prod-cleanser.svg", "/images/lifestyle-2.svg"]),
        1,
        1,
        4.9,
        2
      ],
      [
        "Lumi-C Radiance Glow Serum",
        "lumi-c-radiance-glow-serum",
        "10% stabilized Vitamin C, ferulic acid & sea buckthorn for luminous skin.",
        "Our signature morning radiance serum pairs gentle, stabilized Ethyl Ascorbic Acid with botanical sea buckthorn and squalane. Designed to visibly brighten dull-looking skin, improve the look of uneven tone, and impart a healthy lit-from-within sheen.",
        3850,
        3290,
        "face-serums",
        JSON.stringify(["Normal", "Dry", "Combination", "Oily"]),
        "Aqua, 3-O-Ethyl Ascorbic Acid, Propanediol, Squalane, Hippophae Rhamnoides (Sea Buckthorn) Fruit Oil, Ferulic Acid, Sodium Hyaluronate, Tocopherol.",
        JSON.stringify([
          "Promotes a brighter, more radiant-looking complexion",
          "Helps soften the appearance of dullness and uneven tone",
          "Provides lightweight antioxidant nourishment",
          "Absorbs smoothly under moisturizer and sunscreen"
        ]),
        "Apply 3–4 drops onto clean, slightly damp skin every morning before moisturizer and SPF. Avoid direct contact with eyes.",
        "30 ml / 1.0 fl oz",
        35,
        JSON.stringify(["/images/prod-serum.jpg", "/images/lifestyle-2.svg"]),
        1,
        1,
        4.9,
        2
      ],
      [
        "Velvet Ceramide Barrier Cream",
        "velvet-ceramide-barrier-cream",
        "Whipped multi-ceramide & shea moisturizer for deep, lasting hydration.",
        "A rich yet breathable cloud-whipped moisturizer infused with skin-identical ceramides, squalane, and white tea extract. Cushions dry or sensitized skin with comforting moisture that lasts from morning to night without feeling heavy.",
        3400,
        2950,
        "moisturizers",
        JSON.stringify(["Dry", "Normal", "Sensitive"]),
        "Aqua, Caprylic/Capric Triglyceride, Butyrospermum Parkii (Shea) Butter, Squalane, Ceramide NP, Ceramide AP, Cholesterol, Camellia Sinensis (White Tea) Leaf Extract, Glycerin.",
        JSON.stringify([
          "Delivers deep, long-lasting hydration",
          "Helps comfort dry, tight, or flaky-feeling skin",
          "Supports a supple, resilient moisture barrier",
          "Non-greasy satin finish ideal under makeup"
        ]),
        "Warm a pearl-sized amount between fingertips and press gently onto face and neck morning and evening after serum.",
        "50 ml / 1.7 fl oz",
        28,
        JSON.stringify(["/images/prod-moisturizer.svg", "/images/lifestyle-1.svg"]),
        1,
        1,
        4.8,
        2
      ],
      [
        "Silky Invisible Daily SPF 50+",
        "silky-invisible-daily-spf-50",
        "Broad-spectrum PA++++ lightweight sunscreen with zero white cast.",
        "An ultra-sheer, hydrating daily sunscreen crafted for humid and sunny climates. Enriched with centella asiatica and niacinamide, it melts seamlessly into all skin tones with a soft satin finish—no pilling, no chalkiness, and no greasy residue.",
        2650,
        2250,
        "sunscreens",
        JSON.stringify(["Oily", "Combination", "Normal", "Sensitive"]),
        "Aqua, Dibutyl Adipate, Ethylhexyl Triazone, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Niacinamide, Centella Asiatica Extract, Sodium Hyaluronate, Tocopherol.",
        JSON.stringify([
          "Broad-spectrum SPF 50+ PA++++ daily UV protection",
          "Zero white cast on all skin tones",
          "Breathable, non-sticky satin finish",
          "Soothing centella & niacinamide blend"
        ]),
        "Apply two finger-lengths generously to face, neck, and ears 15 minutes before sun exposure as the final step of your morning routine. Reapply every 2–3 hours when outdoors.",
        "50 ml / 1.7 fl oz",
        50,
        JSON.stringify(["/images/prod-sunscreen.svg", "/images/lifestyle-3.svg"]),
        1,
        1,
        4.9,
        1
      ],
      [
        "Rosewater & Hyaluronic Mist Toner",
        "rosewater-hyaluronic-mist-toner",
        "Damask rose hydrosol & multi-weight hyaluronic acid to plump and prep.",
        "Distilled from fresh Damask rose petals and boosted with dual-weight hyaluronic acid, this ultra-fine essence toner drenches thirsty skin in weightless hydration while soothing the senses with a subtle natural floral aroma.",
        2150,
        1850,
        "toners",
        JSON.stringify(["Dry", "Normal", "Sensitive", "Combination"]),
        "Rosa Damascena Flower Water, Aqua, Glycerin, Hydrolyzed Hyaluronic Acid, Sodium Hyaluronate, Aloe Barbadensis Leaf Juice, Panthenol.",
        JSON.stringify([
          "Instantly refreshes and hydrates freshly cleansed skin",
          "Preps skin for better absorption of serums and creams",
          "Alcohol-free and gentle for sensitive skin",
          "Can be misted throughout the day for a dewy boost"
        ]),
        "After cleansing, spritz 3–4 times over face or pour onto palms and press gently into skin. Follow immediately with serum.",
        "120 ml / 4.0 fl oz",
        38,
        JSON.stringify(["/images/prod-toner.jpg", "/images/lifestyle-1.svg"]),
        1,
        0,
        4.8,
        1
      ],
      [
        "Pink Kaolin & Hibiscus Clay Mask",
        "pink-kaolin-hibiscus-clay-mask",
        "Creamy French pink clay mask that gently refines pores without cracking.",
        "Unlike harsh, drying mud masks, our creamy Pink Kaolin & Hibiscus formula blends silky mineral clay with rosehip oil and hibiscus flower acids to softly lift excess oil and leave skin feeling smooth, velvety, and luminous.",
        2750,
        null,
        "face-masks",
        JSON.stringify(["Oily", "Combination", "Normal"]),
        "Aqua, Kaolin, Glycerin, Hibiscus Sabdariffa Flower Extract, Rosa Canina Fruit Oil, Illite, Montmorillonite, Aloe Barbadensis Leaf Juice, Tocopherol.",
        JSON.stringify([
          "Gently absorbs excess surface oil and impurities",
          "Creamy texture stays comfortable and never over-dries",
          "Leaves skin looking refined, smooth, and fresh",
          "Weekly 10-minute spa ritual at home"
        ]),
        "Apply an even layer to clean, dry skin avoiding the eye and lip area. Leave on for 8–10 minutes, then rinse with warm water using a soft damp cloth. Use 1–2 times weekly.",
        "75 g / 2.6 oz",
        24,
        JSON.stringify(["/images/prod-mask.svg", "/images/lifestyle-3.svg"]),
        0,
        1,
        4.7,
        1
      ],
      [
        "Cashmere Almond & Neroli Body Lotion",
        "cashmere-almond-neroli-body-lotion",
        "Fast-absorbing silky body milk with sweet almond oil, shea, and neroli.",
        "Wrap your body in weightless botanical moisture. Formulated with cold-pressed sweet almond oil, whipped shea butter, and delicate orange blossom water, this lotion absorbs in seconds for petal-soft, subtly scented skin.",
        2850,
        2490,
        "body-lotions",
        JSON.stringify(["Dry", "Normal", "Sensitive"]),
        "Aqua, Prunus Amygdalus Dulcis (Sweet Almond) Oil, Butyrospermum Parkii (Shea) Butter, Glycerin, Citrus Aurantium Amara (Neroli) Flower Water, Squalane, Tocopherol.",
        JSON.stringify([
          "Nourishes dry skin with zero greasy transfer onto clothes",
          "Leaves skin feeling velvety soft and supple",
          "Subtle, calming botanical neroli & almond aroma",
          "Generous 250 ml pump bottle for daily ritual"
        ]),
        "Smooth generously over damp or dry skin after showering, focusing on elbows, knees, and dry areas.",
        "250 ml / 8.4 fl oz",
        31,
        JSON.stringify(["/images/prod-bodylotion.svg", "/images/lifestyle-1.svg"]),
        0,
        0,
        4.8,
        1
      ],
      [
        "The Complete Morning Glow Ritual (4-Piece Set)",
        "complete-morning-glow-ritual",
        "Full-size Cleanser, Rosewater Toner, Lumi-C Serum & Daily SPF 50+ bundle.",
        "Everything you need for a luminous, protected morning routine—curated in our signature keepsake gift box. Save Rs. 1,900 compared to purchasing each full-size essential individually.",
        11100,
        9200,
        "skincare-bundles",
        JSON.stringify(["Normal", "Dry", "Combination", "Oily"]),
        "Includes full sizes of: Botanical Cloud Gel Cleanser (150 ml), Rosewater & Hyaluronic Mist Toner (120 ml), Lumi-C Radiance Glow Serum (30 ml), and Silky Invisible Daily SPF 50+ (50 ml).",
        JSON.stringify([
          "Complete 4-step cleanse, hydrate, glow, and protect ritual",
          "Includes 4 full-size bestsellers in a luxury gift box",
          "Saves Rs. 1,900 over individual retail prices",
          "Ideal for gifting or starting your Solène routine"
        ]),
        "Step 1: Cleanse with Botanical Cloud Gel. Step 2: Mist Rosewater Toner. Step 3: Press 3 drops of Lumi-C Serum. Step 4: Finish with Silky Invisible SPF 50+.",
        "4 Full-Size Products",
        18,
        JSON.stringify(["/images/prod-bundle.svg", "/images/lifestyle-1.svg"]),
        1,
        1,
        5.0,
        2
      ],
      [
        "Niacinamide 5% + Zinc Clarifying Serum",
        "niacinamide-5-zinc-clarifying-serum",
        "Balanced 5% niacinamide & green tea serum for shine control and smooth texture.",
        "Crafted at the optimal 5% concentration for gentle efficacy without irritation, paired with zinc PCA and green tea extract to help balance excess shine and support a smoother, clearer-looking complexion.",
        2950,
        2590,
        "face-serums",
        JSON.stringify(["Oily", "Combination", "Sensitive"]),
        "Aqua, Niacinamide, Pentylene Glycol, Zinc PCA, Camellia Sinensis (Green Tea) Leaf Extract, Panthenol, Glycerin, Allantoin.",
        JSON.stringify([
          "Helps balance excess surface oil and shine",
          "Supports a smoother, more refined skin texture",
          "Gentle 5% strength minimizes risk of sensitivity",
          "Water-light texture layers effortlessly"
        ]),
        "Apply 2–3 drops morning and evening after toner, before moisturizer.",
        "30 ml / 1.0 fl oz",
        33,
        JSON.stringify(["/images/prod-serum.jpg", "/images/lifestyle-2.svg"]),
        0,
        0,
        4.7,
        1
      ],
      [
        "Green Tea & BHA Gentle Pore Wash",
        "green-tea-bha-gentle-pore-wash",
        "Refreshing botanical gel wash with willow bark extract for combination & oily skin.",
        "A crisp, cooling daily face wash powered by white willow bark (natural BHA precursor) and Jeju green tea water to sweep away excess sebum and leave congested skin feeling clean, balanced, and comfortable.",
        2350,
        null,
        "face-wash",
        JSON.stringify(["Oily", "Combination"]),
        "Aqua, Camellia Sinensis Leaf Water, Cocamidopropyl Betaine, Salix Alba (Willow) Bark Extract, Glycerin, Panthenol, Centella Asiatica Extract.",
        JSON.stringify([
          "Helps keep pores feeling fresh and clear of buildup",
          "Balances excess oil without harsh sulfates",
          "Soothing green tea and centella calm the skin",
          "Refreshing botanical scent"
        ]),
        "Lather a small amount with water and massage gently over damp skin for 30 seconds. Rinse well.",
        "150 ml / 5.0 fl oz",
        29,
        JSON.stringify(["/images/prod-cleanser.svg", "/images/lifestyle-3.svg"]),
        0,
        0,
        4.6,
        1
      ],
      [
        "Aqua Cloud Oil-Free Gel Moisturizer",
        "aqua-cloud-oil-free-gel-moisturizer",
        "Bouncy centella & squalane water-gel for weightless hydration.",
        "Designed for oily, combination, and humid-weather skin, this cooling gel-cream bursts into refreshing micro-droplets on contact—delivering hydration with zero heaviness or shine.",
        3100,
        2690,
        "moisturizers",
        JSON.stringify(["Oily", "Combination", "Normal"]),
        "Aqua, Propanediol, Glycerin, Centella Asiatica Extract, Squalane, Betaine, Panthenol, Madecassoside.",
        JSON.stringify([
          "Weightless, cooling gel texture absorbs instantly",
          "Hydrates without clogging pores or adding shine",
          "Calms and refreshes skin in warm weather",
          "Doubles as a soothing overnight sleeping mask"
        ]),
        "Smooth a dime-sized amount over face and neck morning and night after serum.",
        "50 ml / 1.7 fl oz",
        26,
        JSON.stringify(["/images/prod-moisturizer.svg", "/images/lifestyle-2.svg"]),
        0,
        0,
        4.8,
        1
      ],
      [
        "Calm & Hydrate Barrier Duo",
        "calm-hydrate-barrier-duo",
        "Rosewater Mist Toner + Velvet Ceramide Barrier Cream value pair.",
        "Our bestselling hydration pairing for dry, normal, and sensitive skin types. Lock in dewy floral hydration with our Rosewater Mist and seal it with our Ceramide Barrier Cream.",
        5550,
        4590,
        "skincare-bundles",
        JSON.stringify(["Dry", "Normal", "Sensitive"]),
        "Includes full sizes of: Rosewater & Hyaluronic Mist Toner (120 ml) and Velvet Ceramide Barrier Cream (50 ml).",
        JSON.stringify([
          "Two-step moisture drench & barrier lock",
          "Ideal for dry, sensitive, or seasonal skin",
          "Saves Rs. 960 compared to buying separately"
        ]),
        "Mist Rosewater Toner onto clean skin, then immediately massage Velvet Ceramide Cream over damp skin to seal in hydration.",
        "2 Full-Size Products",
        20,
        JSON.stringify(["/images/prod-bundle.svg", "/images/lifestyle-1.svg"]),
        0,
        1,
        4.9,
        1
      ]
    ];

    for (const p of products) {
      insertProd.run(...p);
    }
  }

  // Seed reviews
  const revCount = (db.prepare("SELECT COUNT(*) as c FROM reviews").get() as { c: number }).c;
  if (revCount === 0) {
    const insertRev = db.prepare(
      "INSERT INTO reviews (product_id, customer_name, rating, title, comment, is_verified, is_approved) VALUES (?, ?, ?, ?, ?, 1, 1)"
    );
    const sampleReviews = [
      [1, "Ayesha Khan", 5, "So gentle and creamy!", "My skin usually feels tight after washing, especially in winter, but this cloud cleanser leaves it so soft and calm. Worth every rupee.",],
      [1, "Zoya Tariq", 5, "Holy grail daily wash", "Removes my sunscreen effortlessly without stinging my eyes. Love the subtle botanical scent."],
      [2, "Maham Siddiqui", 5, "Literal glow in a bottle", "I've been using Lumi-C every morning for three weeks and my skin looks noticeably brighter and more even-toned. Doesn't feel sticky at all."],
      [2, "Hira Malik", 5, "No irritation!", "Other vitamin C serums made my cheeks tingle, but this one is so soothing and silky."],
      [3, "Sana Ahmed", 5, "Velvety perfection", "Rich enough for my dry patches yet sits beautifully under foundation. Packaging feels like a luxury international brand."],
      [3, "Fatima Noor", 5, "Saved my dry skin", "Waking up with soft, bouncy skin every morning now."],
      [4, "Amna Raza", 5, "Finally zero white cast!", "In Karachi humidity this feels like nothing on the skin. No chalky residue and doesn't pill under makeup."],
      [5, "Nadia Farooq", 5, "Refreshing rose mist", "The mist is super fine and the rose scent feels like fresh petals, never artificial."],
      [6, "Rida Javed", 5, "Doesn't crack or dry out", "Leaves my T-zone looking fresh and smooth without feeling tight."],
      [7, "Eman Qureshi", 5, "Smells heavenly", "Absorbs fast and leaves a soft satin sheen on arms and legs."],
      [8, "Laiba Imran", 5, "Best gift to myself", "The keepsake box is gorgeous and all 4 products work seamlessly together."],
      [8, "Mehwish Ali", 5, "Amazing value bundle", "Everything arrived packed so safely in Lahore within 2 days. Obsessed with the serum and SPF!"],
      [9, "Kiran Shah", 5, "Balanced my T-zone", "5% niacinamide is the sweet spot—calm, smooth, and zero breakouts."],
      [10, "Sara Nadeem", 4, "Very refreshing", "Cleans well after a long day out without stripping."],
      [11, "Urooj Kamran", 5, "So lightweight", "Perfect summer moisturizer for combination skin."],
      [12, "Mariam Hassan", 5, "Ultimate winter duo", "Using the mist right before the ceramide cream made my skin feel so plump."]
    ];
    for (const r of sampleReviews) {
      insertRev.run(...r);
    }
  }

  // Seed admin and demo customer
  const userCount = (db.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number }).c;
  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (full_name, email, phone, password_hash, role, default_address, default_city, default_postal_code)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertUser.run(
      "Solène Store Admin",
      "admin@soleneskin.pk",
      "+92 300 1234567",
      hashPassword("Admin@1234"),
      "admin",
      "Suite 14, Clifton Block 4",
      "Karachi",
      "75600"
    );
    insertUser.run(
      "Ayesha Khan",
      "ayesha@example.com",
      "+92 321 9876543",
      hashPassword("Customer@123"),
      "customer",
      "House 28-B, Gulberg III",
      "Lahore",
      "54660"
    );
  }

  // Seed coupons
  const couponCount = (db.prepare("SELECT COUNT(*) as c FROM coupons").get() as { c: number }).c;
  if (couponCount === 0) {
    const insertCoupon = db.prepare(
      "INSERT INTO coupons (code, discount_type, discount_value, min_order_pkr, is_active, usage_count) VALUES (?, ?, ?, ?, 1, ?)"
    );
    insertCoupon.run("WELCOME10", "percent", 10, 0, 14);
    insertCoupon.run("GLOW500", "fixed", 500, 3000, 8);
    insertCoupon.run("SOLENE15", "percent", 15, 5000, 5);
  }

  // Seed sample orders for Admin & Order Tracking demo
  const orderCount = (db.prepare("SELECT COUNT(*) as c FROM orders").get() as { c: number }).c;
  if (orderCount === 0) {
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        order_number, user_id, customer_name, phone, email, address, city, postal_code,
        order_notes, payment_method, payment_status, order_status,
        subtotal_pkr, discount_pkr, delivery_fee_pkr, total_pkr, coupon_code
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, product_name, product_image, unit_price_pkr, quantity, line_total_pkr)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const o1 = insertOrder.run(
      "SLN-2026-1001",
      2,
      "Ayesha Khan",
      "+92 321 9876543",
      "ayesha@example.com",
      "House 28-B, Gulberg III",
      "Lahore",
      "54660",
      "Please call before delivery.",
      "COD",
      "Paid",
      "Delivered",
      5440,
      0,
      0,
      5440,
      ""
    );
    insertItem.run(o1.lastInsertRowid, 1, "Botanical Cloud Gel Cleanser", "/images/prod-cleanser.svg", 2150, 1, 2150);
    insertItem.run(o1.lastInsertRowid, 2, "Lumi-C Radiance Glow Serum", "/images/prod-serum.jpg", 3290, 1, 3290);

    const o2 = insertOrder.run(
      "SLN-2026-1002",
      2,
      "Ayesha Khan",
      "+92 321 9876543",
      "ayesha@example.com",
      "House 28-B, Gulberg III",
      "Lahore",
      "54660",
      "",
      "Bank Transfer",
      "Paid",
      "Shipped",
      9200,
      920,
      0,
      8280,
      "WELCOME10"
    );
    insertItem.run(o2.lastInsertRowid, 8, "The Complete Morning Glow Ritual (4-Piece Set)", "/images/prod-bundle.svg", 9200, 1, 9200);

    const o3 = insertOrder.run(
      "SLN-2026-1003",
      null,
      "Maham Siddiqui",
      "+92 333 4567890",
      "maham@example.com",
      "Street 12, F-7/2",
      "Islamabad",
      "44000",
      "Gift wrap if possible.",
      "COD",
      "Pending",
      "Processing",
      2250,
      0,
      250,
      2500,
      ""
    );
    insertItem.run(o3.lastInsertRowid, 4, "Silky Invisible Daily SPF 50+", "/images/prod-sunscreen.svg", 2250, 1, 2250);
  }
}

export interface ProductRow {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  price_pkr: number;
  discount_price_pkr: number | null;
  category_slug: string;
  skin_types: string;
  ingredients: string;
  benefits: string;
  how_to_use: string;
  size_label: string;
  stock_qty: number;
  images: string;
  is_bestseller: number;
  is_featured: number;
  rating_avg: number;
  review_count: number;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  price_pkr: number;
  discount_price_pkr: number | null;
  category_slug: string;
  skin_types: string[];
  ingredients: string;
  benefits: string[];
  how_to_use: string;
  size_label: string;
  stock_qty: number;
  images: string[];
  is_bestseller: boolean;
  is_featured: boolean;
  rating_avg: number;
  review_count: number;
  created_at: string;
}

export function serializeProduct(row: ProductRow): Product {
  return {
    ...row,
    skin_types: safeJsonParse<string[]>(row.skin_types, []),
    benefits: safeJsonParse<string[]>(row.benefits, []),
    images: safeJsonParse<string[]>(row.images, []),
    is_bestseller: Boolean(row.is_bestseller),
    is_featured: Boolean(row.is_featured),
  };
}

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
