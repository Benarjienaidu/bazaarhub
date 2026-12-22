-- ============================================================================
-- BazaarHub Seed Data (Categories, Sample Products across all categories, Coupons)
-- Safe to re-run (uses ON CONFLICT).
-- ============================================================================

insert into public.categories (name, slug, description, icon, accent_color, sort_order) values
  ('Electronics', 'electronics', 'Smartphones, laptops, audio & smart gadgets', 'Smartphone', '#2563eb', 1),
  ('Fashion', 'fashion', 'Men, women & kids apparel, footwear & watches', 'Shirt', '#db2777', 2),
  ('Home & Kitchen', 'home-kitchen', 'Cookware, decor, lighting & everyday essentials', 'Home', '#d97706', 3),
  ('Appliances', 'appliances', 'Mixers, air fryers, irons & smart home machines', 'Tv', '#4f46e5', 4),
  ('Beauty & Care', 'beauty-care', 'Skincare, grooming, fragrances & wellness', 'Sparkles', '#e11d48', 5),
  ('Sports & Fitness', 'sports-fitness', 'Gym gear, yoga mats, running & outdoor essentials', 'Dumbbell', '#059669', 6),
  ('Books & Stationery', 'books-stationery', 'Bestsellers, notebooks, planners & study gear', 'BookOpen', '#7c3aed', 7),
  ('Groceries', 'groceries', 'Dry fruits, coffee, spices & pantry staples', 'ShoppingBasket', '#16a34a', 8)
on conflict (slug) do nothing;

insert into public.coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, is_active) values
  ('WELCOME10', '10% off on your first order above ₹499 (up to ₹1,000)', 'percent', 10, 499, 1000, true),
  ('FESTIVE500', 'Flat ₹500 off on orders above ₹2,999', 'fixed', 500, 2999, 500, true),
  ('SUPER200', 'Flat ₹200 off on orders above ₹1,499', 'fixed', 200, 1499, 200, true)
on conflict (code) do nothing;

insert into public.products (
  category_id, brand, title, slug, short_description, description,
  price, mrp, gst_rate, stock, rating, review_count,
  images, highlights, specs, tags, is_featured, is_deal, is_active
)
values
  (
    (select id from public.categories where slug = 'electronics'),
    'NovaTech',
    'NovaPhone X5 Pro 5G (8GB RAM, 256GB)',
    'novaphone-x5-pro-5g',
    'AMOLED 120Hz display, 50MP OIS triple camera & 5000mAh 67W fast charge',
    'Built for effortless multitasking, gaming, and sharp low-light photography. Features a bright 6.7-inch AMOLED 120Hz display, flagship 4nm processor, stereo speakers, and all-day battery life with 67W turbo charging in the box.',
    27999, 34999, 18, 42, 4.6, 1284,
    array['/products/smartphone.svg'],
    array['6.7" FHD+ AMOLED 120Hz Display', '50MP Sony OIS Triple Camera', '5000mAh Battery with 67W Fast Charge', '1 Year Manufacturer Warranty'],
    '{"Processor":"Octa-Core 4nm 5G","RAM":"8 GB","Storage":"256 GB","Display":"6.7 inch AMOLED 120Hz","Battery":"5000 mAh","OS":"Android 15","SIM":"Dual 5G Nano SIM"}'::jsonb,
    array['smartphone','5g','mobile','phone'], true, true, true
  ),
  (
    (select id from public.categories where slug = 'electronics'),
    'SonicWave',
    'SonicWave Pulse ANC Wireless Headphones',
    'sonicwave-pulse-anc-headphones',
    'Active Noise Cancellation, 60-hour playtime & spatial audio',
    'Tune out the commute with hybrid 42dB active noise cancellation, plush memory-foam ear cushions, dual-device Bluetooth 5.4 pairing, and up to 60 hours of uninterrupted playback.',
    3499, 6999, 18, 85, 4.5, 932,
    array['/products/headphones.svg'],
    array['42dB Hybrid Active Noise Cancellation', '60 Hours Battery Life', 'Dual Device Multipoint Pairing', '10 min Charge = 6 Hours Playback'],
    '{"Driver Size":"40 mm Titanium","Connectivity":"Bluetooth 5.4 & AUX","Battery Life":"60 Hours","Weight":"248 g","Warranty":"1 Year"}'::jsonb,
    array['audio','headphones','bluetooth','anc'], true, true, true
  ),
  (
    (select id from public.categories where slug = 'fashion'),
    'UrbanLoom',
    'Men''s Relaxed Fit Cotton Oxford Shirt',
    'mens-cotton-oxford-shirt',
    '100% breathable combed cotton shirt for office and weekend wear',
    'Tailored from pre-washed combed cotton oxford fabric that softens with every wash. Features a classic button-down collar, chest pocket, and easy relaxed fit suitable for year-round Indian weather.',
    1199, 2499, 12, 120, 4.4, 540,
    array['/products/shirt.svg'],
    array['100% Combed Breathable Cotton', 'Pre-washed Soft Finish', 'Machine Wash Friendly', '7-Day Easy Size Exchange'],
    '{"Fabric":"100% Cotton Oxford","Fit":"Relaxed Fit","Sleeve":"Full Sleeve","Collar":"Button-Down","Care":"Machine Wash Cold"}'::jsonb,
    array['shirt','men','fashion','cotton'], true, false, true
  ),
  (
    (select id from public.categories where slug = 'home-kitchen'),
    'ChefCraft',
    'Tri-Ply Stainless Steel Kadhai with Glass Lid (2.5L)',
    'tri-ply-steel-kadhai-2-5l',
    'Induction & gas compatible, even heating, riveted stay-cool handles',
    'Cook healthier curries and stir-fries with zero hot spots. Three-layer bonded stainless steel with an aluminium core heats rapidly and evenly on both gas stoves and induction cooktops.',
    1699, 2999, 12, 64, 4.7, 718,
    array['/products/cookware.svg'],
    array['Food-Grade 304 Stainless Steel', 'Gas & Induction Compatible', 'Tempered Glass Lid with Steam Vent', '5 Year Warranty'],
    '{"Capacity":"2.5 Litres","Diameter":"24 cm","Material":"Tri-Ply Stainless Steel","Induction Safe":"Yes","Dishwasher Safe":"Yes"}'::jsonb,
    array['kitchen','kadhai','cookware','steel'], true, true, true
  ),
  (
    (select id from public.categories where slug = 'appliances'),
    'AeroHome',
    'AeroCrisp Digital Air Fryer 4.5L (1500W)',
    'aerocrisp-digital-air-fryer-4-5l',
    'Up to 90% less oil with 8 one-touch presets & non-stick basket',
    'Crispy fries, roasted paneer, and baked snacks in minutes. Digital touchscreen panel with 8 preset menus, rapid 360° hot-air circulation, and dishwasher-safe PFOA-free non-stick basket.',
    4299, 7999, 18, 38, 4.6, 612,
    array['/products/airfryer.svg'],
    array['4.5L Family-Size Basket', '1500W Rapid Air Technology', '8 Digital One-Touch Presets', 'Auto Shut-Off Safety'],
    '{"Capacity":"4.5 Litres","Power":"1500 W","Temperature Range":"80°C - 200°C","Timer":"Up to 60 mins","Warranty":"2 Years"}'::jsonb,
    array['airfryer','appliance','kitchen'], false, true, true
  ),
  (
    (select id from public.categories where slug = 'beauty-care'),
    'PureDerma',
    'Vitamin C + Niacinamide Daily Glow Serum (30ml)',
    'vitamin-c-glow-serum-30ml',
    'Brightening, lightweight formula for even skin tone & hydration',
    'Dermatologist-tested daily serum powered by 10% stabilized Vitamin C, 5% Niacinamide, and Hyaluronic Acid. Non-sticky finish suited for all skin types including oily and combination skin.',
    549, 899, 18, 210, 4.5, 1105,
    array['/products/serum.svg'],
    array['10% Vitamin C + 5% Niacinamide', 'Paraben & Sulphate Free', 'Lightweight Fast-Absorbing Texture', 'Suitable for All Skin Types'],
    '{"Volume":"30 ml","Skin Type":"All Skin Types","Key Ingredients":"Vitamin C, Niacinamide, Hyaluronic Acid","Shelf Life":"24 Months"}'::jsonb,
    array['skincare','serum','beauty','glow'], false, false, true
  ),
  (
    (select id from public.categories where slug = 'sports-fitness'),
    'StridePro',
    'StridePro CloudRun Knit Running Shoes',
    'stridepro-cloudrun-shoes',
    'Featherweight breathable mesh with cushioned EVA rebound sole',
    'Engineered for daily jogs, gym sessions, and all-day walking comfort. Breathable knitted upper keeps feet cool while the responsive dual-density sole absorbs impact effortlessly.',
    2199, 4299, 12, 76, 4.4, 488,
    array['/products/shoes.svg'],
    array['Ultra-Light Knit Upper', 'Dual-Density EVA Cushioning', 'Anti-Slip Rubber Outsole', '7-Day Easy Size Exchange'],
    '{"Upper Material":"Breathable Flyknit Mesh","Sole":"EVA + Rubber Grip","Ideal For":"Running, Gym, Walking","Closure":"Lace-Up"}'::jsonb,
    array['shoes','running','sneakers','fitness'], true, true, true
  ),
  (
    (select id from public.categories where slug = 'groceries'),
    'RoastCraft',
    'Single-Origin Malabar Filter Coffee & Dry Fruit Combo',
    'malabar-coffee-dryfruit-combo',
    'Freshly roasted Arabica blend + premium roasted California almonds',
    'Elevate your mornings with 250g medium-dark roasted Chikmagalur Arabica coffee paired with 250g crunchy lightly salted almonds packed in airtight resealable pouches.',
    699, 1099, 5, 150, 4.8, 391,
    array['/products/grocery.svg'],
    array['Fresh Small-Batch Roast', 'Zero Preservatives or Artificial Flavours', 'Airtight Resealable Pouches', 'Pan-India Fast Delivery'],
    '{"Net Weight":"500 g (250g + 250g)","Origin":"Chikmagalur, Karnataka","Diet Type":"Vegetarian","Shelf Life":"9 Months"}'::jsonb,
    array['coffee','almonds','grocery','combo'], false, false, true
  )
on conflict (slug) do nothing;
