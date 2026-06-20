ALTER TABLE reviews
ADD COLUMN admin_response TEXT,
ADD COLUMN status INT DEFAULT 1,
ADD COLUMN response_date TIMESTAMP,
ADD COLUMN last_modified_date TIMESTAMP;
