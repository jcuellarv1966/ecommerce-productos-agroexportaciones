BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

DO $$ 
DECLARE 
    buyer RECORD;
    new_id UUID;
BEGIN
    FOR buyer IN 
        SELECT * FROM (VALUES 
            ('Jessica', 'contact@tradewheel.com', NULL, NULL),
            ('Juan Minaya', 'juanm@tradewheel.com', '+51 998 765 432', NULL),
            ('Fernando E. Guzmán Liñán', 'fernando@tradewheel.com', '+51 987 654 321', NULL),
            ('Hugo Quispe', 'hugo@tradewheel.com', '+51 976 543 210', NULL),
            ('Jose Luis Sosaya', 'jose@tradewheel.com', '+51 965 432 109', NULL),
            ('Domingo Sánchez Bernal', 'domingo@tradewheel.com', '+51 954 321 098', NULL),
            ('Ricardo Zubiate', 'ricardo@tradewheel.com', '+51 943 210 987', 'Divisions Contractors'),
            ('Luis Enrique Flores Falcon', 'luisf@tradewheel.com', '+51 932 109 876', 'FLORES SA'),
            ('Sebass Velasquez', 'sebass@tradewheel.com', '+51 921 098 765', NULL),
            ('David Angulo', 'david@tradewheel.com', '+51 910 987 654', NULL),
            ('Herber Paul Morales Ancco', 'herber@tradewheel.com', '+51 899 876 543', NULL),
            ('Jean Paz', 'jean@tradewheel.com', '+51 888 765 432', NULL),
            ('Marcos Gonzales', 'marcos@tradewheel.com', '+51 877 654 321', NULL),
            ('Joel Rodriguez', 'joel@tradewheel.com', '+51 866 543 210', 'JRA SAC')
        ) AS t(full_name, email, phone, company_name)
    LOOP
        new_id := gen_random_uuid();
        
        -- Insert into auth.users
        INSERT INTO auth.users (
            id, email, encrypted_password, email_confirmed_at, 
            raw_user_meta_data, created_at, updated_at, aud, role
        ) VALUES (
            new_id, buyer.email, extensions.crypt('password123', extensions.gen_salt('bf')), NOW(),
            jsonb_build_object('full_name', buyer.full_name, 'role', 'buyer'), NOW(), NOW(), 'authenticated', 'authenticated'
        );

        -- Insert into auth.identities
        INSERT INTO auth.identities (
            id, user_id, identity_data, provider, provider_id, created_at, updated_at
        ) VALUES (
            new_id, new_id, jsonb_build_object('sub', new_id, 'email', buyer.email), 'email', buyer.email, NOW(), NOW()
        );

        -- Insert into public.profiles
        INSERT INTO public.profiles (
            id, full_name, phone, company_name, country, role, is_verified
        ) VALUES (
            new_id, buyer.full_name, buyer.phone, buyer.company_name, 'Peru', 'buyer'::user_role, true
        ) ON CONFLICT (id) DO UPDATE SET
            full_name = EXCLUDED.full_name,
            phone = EXCLUDED.phone,
            company_name = EXCLUDED.company_name,
            country = EXCLUDED.country,
            role = EXCLUDED.role,
            is_verified = EXCLUDED.is_verified;
    END LOOP;
END $$;

COMMIT;