BEGIN;

CREATE OR REPLACE FUNCTION update_buyer_score()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NEW.table_name = 'buyer_product_interests' THEN
        UPDATE profiles 
        SET rating = rating + 1, updated_at = CURRENT_TIMESTAMP
        WHERE id = NEW.buyer_id;
    END IF;
    
    IF TG_OP = 'INSERT' AND NEW.table_name = 'profile_views' THEN
        UPDATE profiles 
        SET rating = rating + 0.5, updated_at = CURRENT_TIMESTAMP
        WHERE id = NEW.viewer_id;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

COMMIT;