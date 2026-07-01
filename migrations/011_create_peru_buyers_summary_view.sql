BEGIN;

CREATE OR REPLACE VIEW peru_buyers_summary AS
WITH buyer_categories AS (
    SELECT 
        p.id,
        CASE 
            WHEN p.business_experience > 10 THEN 'experienced'
            WHEN p.business_experience > 5 THEN 'intermediate'
            ELSE 'new'
        END as experience_level,
        (
            (CASE WHEN p.user_type = 'buyer' THEN 30 ELSE 0 END) +
            (LEAST(p.rating::integer, 5) * 10) +
            (p.business_experience * 5) +
            (LEAST(p.profile_views, 50) * 0.5) +
            (CASE WHEN p.is_verified THEN 20 ELSE 0 END) +
            (SELECT COUNT(*) FROM buyer_product_interests WHERE buyer_id = p.id) * 5
        ) as calculated_potential,
        p.country
    FROM profiles p
    WHERE p.country = 'Peru' AND p.status = 'active'
)
SELECT 
    experience_level || '_' || 
    CASE 
        WHEN calculated_potential > 80 THEN 'high_value'
        WHEN calculated_potential > 50 THEN 'medium_value'
        ELSE 'standard'
    END as category,
    COUNT(*) as buyer_count,
    ROUND(AVG(calculated_potential), 2) as avg_buying_potential,
    (
        SELECT JSONB_AGG(jsonb_build_object('product', t.product_category, 'count', t.prod_count))
        FROM (
            SELECT bpi.product_category, COUNT(*) as prod_count
            FROM buyer_product_interests bpi
            WHERE bpi.buyer_id IN (SELECT id FROM profiles WHERE country = 'Peru')
            GROUP BY bpi.product_category
            ORDER BY prod_count DESC
            LIMIT 5
        ) t
    ) as most_common_products,
    (
        SELECT JSONB_AGG(jsonb_build_object('country', country, 'count', buyer_count))
        FROM (
            SELECT country, COUNT(*) as buyer_count
            FROM buyer_categories
            GROUP BY country
            ORDER BY buyer_count DESC
            LIMIT 5
        ) sub
    ) as top_countries
FROM buyer_categories bc
GROUP BY 
    experience_level || '_' || 
    CASE 
        WHEN calculated_potential > 80 THEN 'high_value'
        WHEN calculated_potential > 50 THEN 'medium_value'
        ELSE 'standard'
    END
ORDER BY buyer_count DESC;

COMMIT;