BEGIN;

CREATE TABLE IF NOT EXISTS buyer_product_interests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL,
    product_category VARCHAR(100) NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    specific_need TEXT,
    priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high')),
    estimated_quantity INTEGER,
    budget_range VARCHAR(100),
    currency VARCHAR(10) DEFAULT 'USD',
    source_url VARCHAR(500),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_buyer
        FOREIGN KEY (buyer_id)
        REFERENCES profiles(id)
        ON DELETE CASCADE,
    
    CONSTRAINT chk_quantity_positive
        CHECK (estimated_quantity > 0)
);

COMMIT;