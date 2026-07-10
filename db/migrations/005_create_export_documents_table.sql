-- Migration: create export_documents table
CREATE TABLE export_documents (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    doc_type VARCHAR(30) NOT NULL, -- e.g., 'invoice', 'packing_list', 'certificate'
    file_url TEXT NOT NULL,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_export_documents_order_id ON export_documents(order_id);
