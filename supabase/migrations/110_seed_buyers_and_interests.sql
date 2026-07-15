-- ============================================================
-- MIGRACIÓN 110: Seed de compradores internacionales nuevos
--                 + intereses por producto (con cantidad y notas) para 34 compradores
-- Ejecutar en el SQL Editor de Supabase (entorno nuevo o para reproducir).
-- Es IDEMPOTENTE: no duplica auth users ni perfiles ni intereses.
-- ------------------------------------------------------------
-- Notas:
--  * Los 24 compradores originales (15 nacionales + 9 internacionales)
--    ya deben existir en `profiles` (creados por migraciones previas).
--  * Esta migración crea los 10 compradores internacionales adicionales
--    y siembra `buyer_product_interests` para los 34.
--  * avatar_url se deja NULL (el UI muestra fallback de letra). Los
--    favicons en el bucket `buyer-avatars` (Storage) son un paso manual
--    aparte y no se incluyen aquí.
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- ============================================================
-- SECCIÓN A: crear los 10 compradores internacionales nuevos
-- ============================================================
DO $$
DECLARE
  v_uid UUID;
  b jsonb;
  buyers jsonb[] := ARRAY[
    '{"email":"sales@pacificproduce.net","company_name":"Pacific Produce, LLC","country":"Estados Unidos","phone":"+1 301 365 0938","website":"https://www.pacificproduce.net","ruc":"33-1000854","address":"6755 NW 36th Street, Suite 150, Miami, FL 33166, Estados Unidos","bio":"Importador y distribuidor en EE.UU. de espárragos, uvas de mesa, palta Hass y arándanos peruanos (representante de Agrokasa)."}'::jsonb,
    '{"email":"info@fairconnection.eu","company_name":"FairConnection B.V.","country":"Países Bajos","phone":"+31 180 763 100","website":"https://fairconnection.eu","ruc":"NL857946481B01","address":"Handelsweg 180, 2988 DC Ridderkerk, Países Bajos","bio":"Importador-distribuidor en Países Bajos de palta, uvas y arándanos; trae contenedores de uva de mesa desde Perú."}'::jsonb,
    '{"email":"info@harshagebauer.nl","company_name":"Hars & Hagebauer B.V.","country":"Países Bajos","phone":"+31 180 745 100","website":"https://harshagebauer.nl","ruc":"NL01181484","address":"Handelsweg 35, 2988 DB Ridderkerk, Países Bajos","bio":"Hub de importación en Países Bajos de palta, mangos, uvas y limas peruanas."}'::jsonb,
    '{"email":"contact@betabestproduce.com","company_name":"Beta Best Produce B.V.","country":"Países Bajos","phone":"+31 857 994 005","website":"https://betabestproduce.com","ruc":"NL863868393B01","address":"Joop Geesinkweg 50, 1114 AB Amsterdam-Duivendrecht, Países Bajos","bio":"Oficina europea del grupo peruano Beta; comercializa espárragos, uvas, arándanos, palta, cítricos y granada peruanos."}'::jsonb,
    '{"email":"janett@fruigor.com","company_name":"Les Entrepôts Fruigor Inc.","country":"Canadá","phone":"+1 514 355 7541","website":"https://www.fruigor.com/index-en.html","ruc":"140953829","address":"8700 Place Ray Lawson, Anjou, QC H1J 1Z2, Canadá","bio":"Importador canadiense de frutas exóticas; maneja mangos y otros productos peruanos."}'::jsonb,
    '{"email":"sales@peruvianofoods.com","company_name":"Peruviano Foods","country":"Canadá","phone":null,"website":"https://peruvianofoods.com","ruc":null,"address":"120 East Beaver Creek Road, Suite 200, Richmond Hill, ON L4B 4V1, Canadá","bio":"Mayorista importador canadiense de productos peruanos: arándanos, espárragos, jengibre, cúrcuma, limas y mangos."}'::jsonb,
    '{"email":"niqui@niqui.es","company_name":"Frutas Niqui Madriimport S.L.","country":"España","phone":"+34 915 073 300","website":"https://niqui.es","ruc":"B79650305","address":"Mercamadrid, Parcela J-3 (Nave H), 28053 Madrid, España","bio":"Mayorista-importador español pionero en espárragos y uvas peruanas (Mercamadrid)."}'::jsonb,
    '{"email":"contact@kinobe-groupe.fr","company_name":"Kinobé Groupe","country":"Francia","phone":null,"website":"https://kinobe-groupe.fr","ruc":null,"address":"2 rue Odette Jasse, Les Portes d''''Euromed, 13015 Marseille, Francia","bio":"Importador-distribuidor francés de frutos tropicales y contraestación; arándanos peruanos ''El Mayoral'' para retail europeo."}'::jsonb,
    '{"email":"uk@betabestproduce.com","company_name":"Beta Best Produce Ltd","country":"Reino Unido","phone":"+44 3332 405 670","website":"https://betabestproduce.com","ruc":null,"address":null,"bio":"Oficina en Reino Unido del grupo peruano Beta; espárragos, uvas, arándanos, palta, cítricos y granada peruanos."}'::jsonb,
    '{"email":"info@inkawald-germany.com","company_name":"Inkawald Germany","country":"Alemania","phone":null,"website":"https://inkawald-germany.com","ruc":null,"address":null,"bio":"Oficina alemana que conecta productores peruanos con compradores europeos; palta Hass, mandarinas, jengibre y cúrcuma."}'::jsonb
  ];
BEGIN
  FOREACH b IN ARRAY buyers LOOP
    INSERT INTO auth.users (
      id, email, encrypted_password, email_confirmed_at, confirmation_sent_at,
      raw_user_meta_data, created_at, updated_at, aud, role
    )
    SELECT gen_random_uuid(), b->>'email',
           crypt('TEMP_' || encode(gen_random_bytes(9), 'hex'), gen_salt('bf', 10)),
           NOW(), NOW(),
           jsonb_build_object('full_name', b->>'company_name', 'company', b->>'company_name'),
           NOW(), NOW(), 'authenticated', 'authenticated'
    WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE email = b->>'email')
    RETURNING id INTO v_uid;

    IF v_uid IS NULL THEN
      SELECT id INTO v_uid FROM auth.users WHERE email = b->>'email';
    END IF;

    INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at, last_sign_in_at)
    SELECT v_uid, v_uid, jsonb_build_object('sub', v_uid, 'email', b->>'email'), 'email', b->>'email', NOW(), NOW(), NOW()
    WHERE NOT EXISTS (SELECT 1 FROM auth.identities WHERE user_id = v_uid);

    INSERT INTO public.profiles (
      id, role, full_name, company_name, company, country, contact_email, email,
      phone, website, ruc, address, avatar_url, bio, is_verified, user_type, status
    ) VALUES (
      v_uid, 'buyer'::user_role, b->>'company_name', b->>'company_name', b->>'company_name',
      b->>'country', b->>'email', b->>'email',
      NULLIF(b->>'phone',''), NULLIF(b->>'website',''), NULLIF(b->>'ruc',''),
      NULLIF(b->>'address',''), NULL, b->>'bio', true, 'buyer', 'active'
    )
    ON CONFLICT (id) DO UPDATE SET
      country        = EXCLUDED.country,
      contact_email  = EXCLUDED.contact_email,
      email          = EXCLUDED.email,
      phone          = EXCLUDED.phone,
      website        = EXCLUDED.website,
      ruc            = EXCLUDED.ruc,
      address        = EXCLUDED.address,
      avatar_url     = EXCLUDED.avatar_url,
      bio            = EXCLUDED.bio,
      is_verified    = true,
      user_type      = 'buyer',
      status         = 'active';
  END LOOP;
END $$;

-- ============================================================
-- SECCIÓN B: intereses por producto para los 34 compradores
--   (lookup por company_name; reemplaza lo existente)
-- ============================================================
DO $$
DECLARE
  rec jsonb;
  arr jsonb[] := ARRAY[
    '{"c":"Pacific Produce, LLC","i":[["Espárragos verdes","Hortalizas","high",60000,"Principal proveedor: Chavín de Huántar / TALSA. Perú es el mayor exportador mundial de espárragos."],["Uvas de mesa","Frutas","high",90000,"Variedades seedless (Red Globe, Sweet Globe). Perú líder en uva de mesa."],["Palta Hass","Frutas","high",75000,"Palta Hass es el principal producto fresco de Perú; demanda estable en EE.UU."],["Arándanos","Frutas","medium",40000,"Perú exportó US$2,455M en arándanos 2025 (+11.6%)."]]}'::jsonb,
    '{"c":"FairConnection B.V.","i":[["Palta Hass","Frutas","high",70000,"Hub de importación en Ridderkerk; abastece retail holandés."],["Uvas de mesa","Frutas","high",60000,"Temporada de contraestación (oct-mar)."],["Arándanos","Frutas","medium",35000,null]]}'::jsonb,
    '{"c":"Hars & Hagebauer B.V.","i":[["Palta Hass","Frutas","high",80000,null],["Mangos","Frutas","high",50000,null],["Uvas de mesa","Frutas","medium",45000,null],["Limas","Cítricos","medium",30000,null]]}'::jsonb,
    '{"c":"Beta Best Produce B.V.","i":[["Espárragos","Hortalizas","high",55000,null],["Uvas de mesa","Frutas","high",70000,null],["Arándanos","Frutas","high",50000,null],["Palta Hass","Frutas","high",60000,null],["Cítricos","Cítricos","medium",40000,null],["Granada","Frutas","medium",25000,null]]}'::jsonb,
    '{"c":"Les Entrepôts Fruigor Inc.","i":[["Mangos","Frutas","high",70000,"Importador canadiense de frutas exóticas; mangos de Piura/Sierra."],["Piñas","Frutas","high",40000,null],["Papaya","Frutas","medium",20000,null]]}'::jsonb,
    '{"c":"Peruviano Foods","i":[["Arándanos","Frutas","high",50000,null],["Espárragos","Hortalizas","high",45000,null],["Jengibre","Especias","high",30000,null],["Cúrcuma","Especias","high",25000,null],["Limas","Cítricos","medium",35000,null],["Mangos","Frutas","medium",40000,null]]}'::jsonb,
    '{"c":"Frutas Niqui Madriimport S.L.","i":[["Espárragos","Hortalizas","high",60000,"Pioneros en espárragos peruanos en Mercamadrid."],["Uvas de mesa","Frutas","high",50000,null]]}'::jsonb,
    '{"c":"Kinobé Groupe","i":[["Arándanos","Frutas","high",40000,"Comercializa arándanos ''El Mayoral'' para retail francés."]]}'::jsonb,
    '{"c":"Beta Best Produce Ltd","i":[["Espárragos","Hortalizas","high",50000,null],["Uvas de mesa","Frutas","high",60000,null],["Arándanos","Frutas","high",45000,null],["Palta Hass","Frutas","high",55000,null],["Cítricos","Cítricos","medium",35000,null],["Granada","Frutas","medium",22000,null]]}'::jsonb,
    '{"c":"Inkawald Germany","i":[["Palta Hass","Frutas","high",60000,null],["Mandarinas","Cítricos","high",45000,null],["Jengibre","Especias","high",28000,null],["Cúrcuma","Especias","high",22000,null]]}'::jsonb,
    '{"c":"B.C. Frozen Foods Ltd","i":[["Arándanos IQF","Frutas congeladas","high",80000,null],["Frambuesas IQF","Frutas congeladas","high",50000,null],["Mangos Kent congelados","Frutas congeladas","high",60000,null],["Espárragos congelados","Hortalizas congeladas","medium",40000,null]]}'::jsonb,
    '{"c":"David Oppenheimer Company","i":[["Palta Hass","Frutas","high",90000,null],["Uvas de mesa","Frutas","high",70000,null],["Cítricos","Cítricos","high",50000,null],["Arándanos","Frutas","medium",40000,null]]}'::jsonb,
    '{"c":"Distribuidora La Jugosita Inc","i":[["Jugos de naranja","Bebidas","high",120000,null],["Mangos","Frutas","high",60000,null],["Piñas","Frutas","high",50000,null],["Cítricos","Cítricos","medium",45000,null]]}'::jsonb,
    '{"c":"Global Fresh Trading B.V.","i":[["Uvas de mesa","Frutas","high",85000,null],["Palta Hass","Frutas","high",80000,null],["Arándanos","Frutas","high",55000,null],["Mangos","Frutas","high",45000,null],["Granada","Frutas","medium",30000,null]]}'::jsonb,
    '{"c":"Matosantos Commercial Corp","i":[["Espárragos","Hortalizas","high",100000,null],["Uvas de mesa","Frutas","high",90000,null],["Arándanos","Frutas","high",60000,null],["Palta Hass","Frutas","high",70000,null],["Granada","Frutas","medium",35000,null],["Cítricos","Cítricos","medium",40000,null]]}'::jsonb,
    '{"c":"Nature''s Touch Frozen Foods Inc.","i":[["Arándanos IQF","Frutas congeladas","high",90000,"Mayor importador de IQF peruano a Canadá."],["Frambuesas IQF","Frutas congeladas","high",55000,null],["Moras IQF","Frutas congeladas","high",40000,null],["Mangos congelados","Frutas congeladas","medium",45000,null]]}'::jsonb,
    '{"c":"Patagonia Foods","i":[["Espárragos","Hortalizas","high",95000,null],["Uvas de mesa","Frutas","high",80000,null],["Palta Hass","Frutas","high",65000,null],["Arándanos","Frutas","medium",45000,null],["Cítricos","Cítricos","medium",40000,null]]}'::jsonb,
    '{"c":"Royal Fruit Holland B.V.","i":[["Cítricos","Cítricos","high",70000,null],["Uvas de mesa","Frutas","high",60000,null],["Palta Hass","Frutas","high",55000,null],["Mangos","Frutas","medium",40000,null]]}'::jsonb,
    '{"c":"Snowcrest Foods Ltd.","i":[["Arándanos","Frutas","high",85000,null],["Frambuesas","Frutas","high",50000,null],["Moras","Frutas","high",35000,null],["Mangos","Frutas","medium",40000,null]]}'::jsonb,
    '{"c":"Agrícola y Ganadera Chavín de Huántar S.A.C.","i":[["Espárragos","Hortalizas","high",120000,null],["Papa","Tubérculos","high",200000,null],["Hortalizas de raíz","Hortalizas","medium",80000,null]]}'::jsonb,
    '{"c":"Agro Exportaciones Perú Foods S.A.C.","i":[["Espárragos","Hortalizas","high",90000,null],["Palta Hass","Frutas","high",70000,null],["Mangos","Frutas","high",60000,null],["Uvas de mesa","Frutas","medium",50000,null]]}'::jsonb,
    '{"c":"Añay Peruvian Fruits S.A.C.","i":[["Mangos","Frutas","high",110000,null],["Uvas de mesa","Frutas","high",80000,null],["Arándanos","Frutas","high",50000,null],["Granada","Frutas","medium",40000,null]]}'::jsonb,
    '{"c":"Corporación Tierra Brava S.A.C.","i":[["Palta Hass","Frutas","high",100000,null],["Cítricos","Cítricos","high",70000,null],["Uvas de mesa","Frutas","high",60000,null]]}'::jsonb,
    '{"c":"Dominus S.A.C.","i":[["Uvas de mesa","Frutas","high",130000,null],["Arándanos","Frutas","high",70000,null],["Granada","Frutas","high",50000,null],["Cítricos","Cítricos","medium",45000,null]]}'::jsonb,
    '{"c":"Fe Internacional del Perú S.A.C.","i":[["Espárragos","Hortalizas","high",95000,null],["Palta Hass","Frutas","high",75000,null],["Mangos","Frutas","high",60000,null],["Cítricos","Cítricos","medium",40000,null]]}'::jsonb,
    '{"c":"Fruit X Change S.A.C.","i":[["Granada","Frutas","high",60000,null],["Arándanos","Frutas","high",50000,null],["Mangos","Frutas","high",50000,null]]}'::jsonb,
    '{"c":"Frutical Consorcio Agrícola S.A.C.","i":[["Palta Hass","Frutas","high",110000,null],["Cítricos","Cítricos","high",80000,null],["Mangos","Frutas","high",65000,null]]}'::jsonb,
    '{"c":"Frutos Tropicales Perú Export S.A.C.","i":[["Mangos","Frutas","high",130000,null],["Piñas","Frutas","high",70000,null],["Papaya","Frutas","high",50000,null],["Aguaymanto","Frutas","medium",30000,null]]}'::jsonb,
    '{"c":"Hurrem Peruvian S.A.C.","i":[["Arándanos","Frutas","high",60000,null],["Granada","Frutas","high",55000,null],["Uvas de mesa","Frutas","high",50000,null]]}'::jsonb,
    '{"c":"Inversiones Frigoríficas PRC S.A.C.","i":[["Espárragos congelados","Hortalizas congeladas","high",90000,null],["Mangos congelados","Frutas congeladas","high",60000,null],["Arándanos IQF","Frutas congeladas","medium",40000,null]]}'::jsonb,
    '{"c":"Peruvian Organic Farms E.I.R.L.","i":[["Espárragos orgánicos","Hortalizas","high",50000,null],["Granada","Frutas","high",45000,null],["Cúrcuma","Especias","high",30000,null],["Jengibre","Especias","high",30000,null],["Aguaymanto","Frutas","medium",20000,null]]}'::jsonb,
    '{"c":"Sukay Foods S.A.C.","i":[["Mangos","Frutas","high",90000,null],["Piñas","Frutas","high",50000,null]]}'::jsonb,
    '{"c":"TALSA S.A.C.","i":[["Espárragos","Hortalizas","high",150000,"Procesador líder de espárragos en Perú."],["Alcachofas","Hortalizas","high",80000,null],["Palta Hass","Frutas","high",70000,null],["Pimientos","Hortalizas","medium",50000,null]]}'::jsonb,
    '{"c":"Wayku Foods S.A.C.","i":[["Arándanos","Frutas","high",55000,null],["Granada","Frutas","high",50000,null],["Uvas de mesa","Frutas","high",45000,null],["Frutos secos","Frutos secos","medium",30000,null]]}'::jsonb
  ];
  pid UUID;
  it jsonb;
  i INT;
BEGIN
  FOREACH rec IN ARRAY arr LOOP
    SELECT id INTO pid FROM public.profiles WHERE company_name = rec->>'c';
    IF pid IS NULL THEN
      RAISE NOTICE 'Perfil no encontrado para: %', rec->>'c';
      CONTINUE;
    END IF;

    DELETE FROM public.buyer_product_interests WHERE buyer_id = pid;

    FOR i IN 0 .. jsonb_array_length(rec->'i') - 1 LOOP
      it := rec->'i' -> i;
      INSERT INTO public.buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
      VALUES (pid, it->>1, it->>0, it->>2, NULLIF(it->>3, ''), NULLIF(it->>4, ''));
    END LOOP;
  END LOOP;
END $$;
