-- Sửa cột name nếu Hibernate/ddl-auto tạo nhầm kiểu bytea (gây lỗi lower(bytea))
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'products'
          AND column_name = 'name'
          AND udt_name = 'bytea'
    ) THEN
        ALTER TABLE products
            ALTER COLUMN name TYPE VARCHAR(255)
            USING convert_from(name, 'UTF8');
    END IF;
END $$;
