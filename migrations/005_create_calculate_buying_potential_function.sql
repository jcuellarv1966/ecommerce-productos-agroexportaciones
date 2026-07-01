BEGIN;

CREATE OR REPLACE FUNCTION calculate_buying_potential()
RETURNS TRIGGER AS $$
BEGIN
    NEW.buying_potential := (
        (CASE WHEN NEW.user_type = 'buyer' THEN 30 ELSE 0 END) +
        (LEAST(NEW.rating::integer, 5) * 10) +
        (NEW.business_experience * 5) +
        (LEAST(NEW.profile_views, 50) * 0.5) +
        (CASE WHEN NEW.is_verified THEN 20 ELSE 0 END) +
        (SELECT COUNT(*) FROM buyer_product_interests WHERE buyer_id = NEW.id) * 5
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMIT;