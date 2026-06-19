CREATE TABLE IF NOT EXISTS inventory_receipts (
    id_receipt BIGSERIAL PRIMARY KEY,
    user_id BIGINT,
    total_value NUMERIC(38, 2),
    note TEXT,
    create_date TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory_receipt_details (
    id_receipt_detail BIGSERIAL PRIMARY KEY,
    id_receipt BIGINT,
    id_product BIGINT,
    quantity INT NOT NULL,
    price NUMERIC(38, 2) NOT NULL,
    total_value NUMERIC(38, 2) NOT NULL,
    CONSTRAINT fk_receipt FOREIGN KEY (id_receipt) REFERENCES inventory_receipts (id_receipt),
    CONSTRAINT fk_product FOREIGN KEY (id_product) REFERENCES products (id_product)
);
