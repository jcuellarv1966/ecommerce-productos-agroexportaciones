BEGIN;

CREATE OR REPLACE VIEW potential_buyers AS
SELECT 
    p.id,
    p.full_name,
    p.email,
    p.phone,
    p.company,
    p.country,
    p.user_type,
    p.rating,
    p.business_experience,
    p.profile_views,
    p.is_verified,
    (
        (CASE WHEN p.user_type = 'buyer' THEN 30 ELSE 0 END) +
        (LEAST(p.rating::integer, 5) * 10) +
        (p.business_experience * 5) +
        (LEAST(p.profile_views, 50) * 0.5) +
        (CASE WHEN p.is_verified THEN 20 ELSE 0 END) +
        (SELECT COUNT(*) FROM buyer_product_interests WHERE buyer_id = p.id) * 5
    ) as buying_potential,
    COUNT(bpi.id) as product_interests_count,
    MAX(bpi.created_at) as last_interest_date,
    CASE 
        WHEN (
            (CASE WHEN p.user_type = 'buyer' THEN 30 ELSE 0 END) +
            (LEAST(p.rating::integer, 5) * 10) +
            (p.business_experience * 5) +
            (LEAST(p.profile_views, 50) * 0.5) +
            (CASE WHEN p.is_verified THEN 20 ELSE 0 END) +
            (SELECT COUNT(*) FROM buyer_product_interests WHERE buyer_id = p.id) * 5
        ) > 100 THEN 'high'
        WHEN (
            (CASE WHEN p.user_type = 'buyer' THEN 30 ELSE 0 END) +
            (LEAST(p.rating::integer, 5) * 10) +
            (p.business_experience * 5) +
            (LEAST(p.profile_views, 50) * 0.5) +
            (CASE WHEN p.is_verified THEN 20 ELSE 0 END) +
            (SELECT COUNT(*) FROM buyer_product_interests WHERE buyer_id = p.id) * 5
        ) > 50 THEN 'medium'
        ELSE 'low'
    END as potential_level,
    EXTRACT(DAY FROM (CURRENT_TIMESTAMP - p.registration_date)) as days_since_registration
FROM profiles p
LEFT JOIN buyer_product_interests bpi ON p.id = bpi.buyer_id
WHERE p.status = 'active' AND p.user_type = 'buyer'
GROUP BY p.id
ORDER BY buying_potential DESC;

COMMIT;