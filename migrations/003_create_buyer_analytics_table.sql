BEGIN;

CREATE TABLE IF NOT EXISTS buyer_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL,
    total_buyers INTEGER DEFAULT 0,
    new_buyers INTEGER DEFAULT 0,
    active_buyers INTEGER DEFAULT 0,
    total_interests INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT unique_daily_analytics
        UNIQUE (date)
);

CREATE INDEX IF NOT EXISTS idx_buyer_analytics_date ON buyer_analytics(date);

COMMIT;