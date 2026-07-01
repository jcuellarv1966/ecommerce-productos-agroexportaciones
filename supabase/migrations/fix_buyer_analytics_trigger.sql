-- ============================================================
-- MIGRATION: Fix trg_buyer_analytics to handle conflict on unique date
-- ============================================================

CREATE OR REPLACE FUNCTION create_buyer_analytics()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO buyer_analytics (date, total_buyers, new_buyers, active_buyers, total_interests)
    SELECT 
        CURRENT_DATE,
        COUNT(CASE WHEN p.registration_date >= CURRENT_DATE - INTERVAL '1 day' THEN 1 END) as total_buyers,
        COUNT(CASE WHEN p.registration_date >= CURRENT_DATE THEN 1 END) as new_buyers,
        COUNT(CASE WHEN p.last_login >= CURRENT_DATE - INTERVAL '1 day' THEN 1 END) as active_buyers,
        COUNT(bpi.id) as total_interests
    FROM profiles p
    LEFT JOIN buyer_product_interests bpi ON p.id = bpi.buyer_id
    WHERE p.created_at >= CURRENT_DATE
    ON CONFLICT (date) DO UPDATE SET
        total_buyers = EXCLUDED.total_buyers,
        new_buyers = EXCLUDED.new_buyers,
        active_buyers = EXCLUDED.active_buyers,
        total_interests = EXCLUDED.total_interests;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;
