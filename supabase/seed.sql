-- ============================================================================
-- BOUTIKI - Données de démonstration (Artisanat Aschi + 8 produits)
-- Exécuter APRÈS schema.sql et APRÈS avoir créé au moins un utilisateur Auth.
-- Remplacez l'email ci-dessous par l'email de votre compte vendeur créé dans
-- Supabase Auth (ou créez-le d'abord via /register).
-- ============================================================================

do $$
declare
  v_owner_id uuid;
  v_store_id uuid;
  v_cat_deco uuid;
  v_cat_mobilier uuid;
  v_cat_paniers uuid;
  v_cat_accessoires uuid;
  v_p1 uuid;
  v_p2 uuid;
  v_p3 uuid;
  v_p4 uuid;
  v_p5 uuid;
  v_p6 uuid;
  v_p7 uuid;
  v_p8 uuid;
  v_order1 uuid;
  v_order2 uuid;
  v_order3 uuid;
begin
  -- Récupère le premier utilisateur inscrit dans profiles
  select id into v_owner_id from public.profiles order by created_at asc limit 1;

  if v_owner_id is null then
    raise notice 'Aucun utilisateur trouvé dans public.profiles. Créez un compte via /register puis relancez seed.sql.';
    return;
  end if;

  -- Création de la boutique de démonstration : Artisanat Aschi
  insert into public.stores (
    owner_id, name, slug, description, description_ar,
    banner_url, primary_color, whatsapp_number,
    instagram_url, facebook_url, is_active, plan,
    onboarding_completed, delivery_mode, default_delivery_fee,
    free_delivery_threshold, order_counter
  ) values (
    v_owner_id,
    'Artisanat Aschi',
    'artisanat-aschi',
    'Pièces uniques faites main en Tunisie — bois d''olivier, osier tressé et décoration authentique.',
    'قطع فريدة مصنوعة يدوياً في تونس — خشب الزيتون، السلال المنسوجة والديكور التقليدي الأصيل.',
    '/demo/banner.jpg',
    '#5B3CF5',
    '21698123456',
    'https://instagram.com/artisanat.aschi',
    'https://facebook.com/artisanat.aschi',
    true,
    'pro',
    true,
    'by_governorate',
    8.00,
    250.00,
    1042
  )
  on conflict (slug) do update set name = excluded.name
  returning id into v_store_id;

  -- Catégories
  insert into public.categories (store_id, name, name_ar, slug, sort_order)
  values (v_store_id, 'Décoration', 'ديكور', 'decoration', 1)
  on conflict (store_id, slug) do update set name = excluded.name returning id into v_cat_deco;

  insert into public.categories (store_id, name, name_ar, slug, sort_order)
  values (v_store_id, 'Mobilier', 'أثاث', 'mobilier', 2)
  on conflict (store_id, slug) do update set name = excluded.name returning id into v_cat_mobilier;

  insert into public.categories (store_id, name, name_ar, slug, sort_order)
  values (v_store_id, 'Paniers', 'سلال', 'paniers', 3)
  on conflict (store_id, slug) do update set name = excluded.name returning id into v_cat_paniers;

  insert into public.categories (store_id, name, name_ar, slug, sort_order)
  values (v_store_id, 'Accessoires', 'إكسسوارات', 'accessoires', 4)
  on conflict (store_id, slug) do update set name = excluded.name returning id into v_cat_accessoires;

  -- 8 Produits artisanaux tunisiens
  insert into public.products (store_id, category_id, name, name_ar, description, description_ar, price, compare_at_price, stock, track_stock, sort_order)
  values (
    v_store_id, v_cat_mobilier,
    'Table artisanale en bois d''olivier', 'طاولة تقليدية من خشب الزيتون',
    'Table basse ronde façonnée à la main dans du bois d''olivier tunisien massif. Finition huile naturelle, idéale pour salon moderne ou traditionnel.',
    'طاولة قهوة مستديرة مصنوعة يدوياً من خشب الزيتون التونسي الأصيل مع طلاء بالزيت الطبيعي.',
    299.00, 349.00, 6, true, 1
  ) returning id into v_p1;

  insert into public.products (store_id, category_id, name, name_ar, description, description_ar, price, stock, track_stock, sort_order)
  values (
    v_store_id, v_cat_mobilier,
    'Chaise en bois naturel', 'كرسي من الخشب الطبيعي',
    'Chaise minimaliste fabriquée artisanalement à Nabeul avec assise ergonomique et finition vernis mat.',
    'كرسي بتصميم أنيق مصنوع يدوياً في نابل من الخشب الطبيعي المتين.',
    249.00, 10, true, 2
  ) returning id into v_p2;

  insert into public.products (store_id, category_id, name, name_ar, description, description_ar, price, compare_at_price, stock, track_stock, sort_order)
  values (
    v_store_id, v_cat_deco,
    'Vase décoratif artisanal', 'مزهرية ديكور يدوية',
    'Duo de vases décoratifs en céramique et fibres naturelles tressées, parfait pour fleurs séchées et pampas.',
    'مزهرية ديكور مصنوعة يدوياً من الفخار والألياف الطبيعية، مثالية للورود المجففة.',
    79.00, 95.00, 18, true, 3
  ) returning id into v_p3;

  insert into public.products (store_id, category_id, name, name_ar, description, description_ar, price, stock, track_stock, sort_order)
  values (
    v_store_id, v_cat_deco,
    'Lampe en bois naturel', 'مصباح من الخشب الطبيعي',
    'Lampe de chevet sculptée en bois massif avec abat-jour en lin écru diffusant une lumière douce et chaleureuse.',
    'مصباح طاولة منحوت من الخشب الطبيعي مع غطاء من الكتان يمنح إضاءة دافئة.',
    129.00, 12, true, 4
  ) returning id into v_p4;

  insert into public.products (store_id, category_id, name, name_ar, description, description_ar, price, stock, track_stock, sort_order)
  values (
    v_store_id, v_cat_mobilier,
    'Étagère murale en bois', 'رف حائط خشبي',
    'Étagère murale flottante en bois naturel avec fixations invisibles. Parfaite pour exposer vos objets déco.',
    'رف حائط معلق من الخشب الطبيعي بتصميم عصري لعرض التحف والديكورات.',
    199.00, 8, true, 5
  ) returning id into v_p5;

  insert into public.products (store_id, category_id, name, name_ar, description, description_ar, price, compare_at_price, stock, track_stock, sort_order)
  values (
    v_store_id, v_cat_paniers,
    'Panier en osier fait main', 'سلة من السعف مصنوعة يدوياً',
    'Panier tressé à la main en feuilles de palmier naturelles avec motif cœur brodé et poignées renforcées.',
    'سلة منسوجة يدوياً من سعف النخيل الطبيعي مع تطريز أنيق ومقابض مريحة.',
    89.00, 105.00, 24, true, 6
  ) returning id into v_p6;

  insert into public.products (store_id, category_id, name, name_ar, description, description_ar, price, stock, track_stock, sort_order)
  values (
    v_store_id, v_cat_deco,
    'Tapis tunisien traditionnel (Mergoum)', 'زربية تونسية تقليدية (مرقوم)',
    'Tapis Mergoum tissé à la main en pure laine avec motifs géométriques berbères authentiques (120 x 180 cm).',
    'مرقوم تونسي منسوج يدوياً من الصوف الطبيعي بنقوش هندسية تقليدية أصيلة.',
    159.00, 5, true, 7
  ) returning id into v_p7;

  insert into public.products (store_id, category_id, name, name_ar, description, description_ar, price, stock, track_stock, sort_order)
  values (
    v_store_id, v_cat_accessoires,
    'Plateau de service en bois d''olivier', 'صينية تقديم من خشب الزيتون',
    'Plateau de service artisanal au veinage unique, idéal pour le café turc, le thé aux pignons ou les réceptions.',
    'صينية تقديم فاخرة من خشب الزيتون الطبيعي، مثالية لتقديم القهوة والشاي التونسي.',
    65.00, 20, true, 8
  ) returning id into v_p8;

  -- Images des produits
  insert into public.product_images (store_id, product_id, url, sort_order) values
    (v_store_id, v_p1, '/demo/table-artisanale.jpg', 0),
    (v_store_id, v_p2, '/demo/chaise-bois.jpg', 0),
    (v_store_id, v_p3, '/demo/vase-decoratif.jpg', 0),
    (v_store_id, v_p4, '/demo/lampe-bois.jpg', 0),
    (v_store_id, v_p5, '/demo/etagere-murale.jpg', 0),
    (v_store_id, v_p6, '/demo/panier-tresse.jpg', 0),
    (v_store_id, v_p7, '/demo/tapis-tunisien.jpg', 0),
    (v_store_id, v_p8, '/demo/plateau-olivier.jpg', 0);

  -- Variantes
  insert into public.product_variants (store_id, product_id, name, value, price_adjustment, stock) values
    (v_store_id, v_p1, 'Diamètre', '60 cm', 0.00, 4),
    (v_store_id, v_p1, 'Diamètre', '80 cm', 50.00, 2),
    (v_store_id, v_p6, 'Taille', 'Moyen', 0.00, 14),
    (v_store_id, v_p6, 'Taille', 'Grand', 15.00, 10),
    (v_store_id, v_p7, 'Couleur', 'Terre cuite', 0.00, 3),
    (v_store_id, v_p7, 'Couleur', 'Bleu Indigo', 10.00, 2);

  -- Zones de livraison (exemples par gouvernorat)
  insert into public.delivery_zones (store_id, governorate, fee, is_active) values
    (v_store_id, 'Tunis', 7.00, true),
    (v_store_id, 'Ariana', 7.00, true),
    (v_store_id, 'Ben Arous', 7.00, true),
    (v_store_id, 'Manouba', 7.00, true),
    (v_store_id, 'Nabeul', 8.00, true),
    (v_store_id, 'Sousse', 8.00, true),
    (v_store_id, 'Monastir', 8.00, true),
    (v_store_id, 'Sfax', 8.00, true),
    (v_store_id, 'Bizerte', 8.00, true)
  on conflict (store_id, governorate) do nothing;

  -- Code promo démo
  insert into public.promo_codes (store_id, code, discount_type, discount_value, max_uses, is_active)
  values (v_store_id, 'BIENVENUE10', 'percentage', 10.00, 100, true)
  on conflict (store_id, code) do nothing;

  -- Quelques commandes exemples
  insert into public.orders (store_id, order_number, customer_name, customer_phone, governorate, address, status, subtotal, delivery_fee, discount_amount, total)
  values (v_store_id, 1040, 'Sarra Mansouri', '+21655234567', 'Sousse', 'Avenue Habib Bourguiba, Sousse', 'delivered', 199.00, 8.00, 0.00, 207.00)
  on conflict (store_id, order_number) do nothing returning id into v_order1;

  insert into public.orders (store_id, order_number, customer_name, customer_phone, governorate, address, status, subtotal, delivery_fee, discount_amount, total)
  values (v_store_id, 1041, 'Youssef Trabelsi', '+21622876543', 'Ariana', 'Ennasr 2, Rue des Jasmins', 'confirmed', 89.00, 7.00, 0.00, 96.00)
  on conflict (store_id, order_number) do nothing returning id into v_order2;

  insert into public.orders (store_id, order_number, customer_name, customer_phone, governorate, address, status, subtotal, delivery_fee, discount_amount, total)
  values (v_store_id, 1042, 'Ahmed Ben Ali', '+21698123456', 'Tunis', '123 Rue Habib Bourguiba, Tunis', 'new', 299.00, 0.00, 0.00, 299.00)
  on conflict (store_id, order_number) do nothing returning id into v_order3;

  if v_order1 is not null then
    insert into public.order_items (store_id, order_id, product_id, product_name, product_image, unit_price, quantity, line_total)
    values (v_store_id, v_order1, v_p5, 'Étagère murale en bois', '/demo/etagere-murale.jpg', 199.00, 1, 199.00);
  end if;

  if v_order2 is not null then
    insert into public.order_items (store_id, order_id, product_id, product_name, product_image, variant_label, unit_price, quantity, line_total)
    values (v_store_id, v_order2, v_p6, 'Panier en osier fait main', '/demo/panier-tresse.jpg', 'Taille: Moyen', 89.00, 1, 89.00);
  end if;

  if v_order3 is not null then
    insert into public.order_items (store_id, order_id, product_id, product_name, product_image, variant_label, unit_price, quantity, line_total)
    values (v_store_id, v_order3, v_p1, 'Table artisanale en bois d''olivier', '/demo/table-artisanale.jpg', 'Diamètre: 60 cm', 299.00, 1, 299.00);
  end if;
end $$;
