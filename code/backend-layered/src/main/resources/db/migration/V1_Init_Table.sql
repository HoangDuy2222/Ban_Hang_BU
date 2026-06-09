-- Database: dshop_db
DROP TABLE IF EXISTS user_role CASCADE;
DROP TABLE IF EXISTS role CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS product_images  CASCADE;
DROP TABLE IF EXISTS categories  CASCADE;

-- ========================================================
-- 1. BẢNG ĐỘC LẬP (Không phụ thuộc khóa ngoại)
-- ========================================================

CREATE TABLE role (
    id_role SERIAL PRIMARY KEY,
    role_name VARCHAR(100) NOT NULL
);

CREATE TABLE categories (
    id_category SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    image TEXT,
    description TEXT,
	parent_id INT REFERENCES categories(id_category) ON DELETE CASCADE,
    status INT DEFAULT 1,
    create_by INT,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_by INT,
    update_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE units (
    id_unit SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE promotions (
    id_promotion SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    image TEXT,
    description TEXT,
    promotion_value NUMERIC(15, 2),
    start_date TIMESTAMP,
    end_date TIMESTAMP
);

CREATE TABLE payment_methods (
    id_payment_method SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    api_endpoint VARCHAR(255),
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ========================================================
-- 2. BẢNG NGƯỜI DÙNG & PHÂN QUYỀN
-- ========================================================

CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    date DATE,
    gender VARCHAR(50),
	phone VARCHAR(20),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    status INT DEFAULT 1,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_role (
    id_role INT REFERENCES roles(id_role) ON DELETE CASCADE,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    PRIMARY KEY (id_role, user_id)
);

CREATE TABLE addresses (
    id_address SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    full_name VARCHAR(255),
    phone VARCHAR(20),
    email VARCHAR(255),
    address TEXT NOT NULL,
    is_default BOOLEAN DEFAULT FALSE
);

-- ========================================================
-- 3. BẢNG SẢN PHẨM & GIÁ CẢ
-- ========================================================

CREATE TABLE products (
    id_product SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE,
    origin VARCHAR(100),
    brand VARCHAR(100),
    price NUMERIC(15, 2) NOT NULL,
    promotion_price NUMERIC(15, 2),
    quantity INT DEFAULT 0,
    description TEXT,
    detail TEXT,
    status INT DEFAULT 1,
    star INT DEFAULT 0,
    id_category INT REFERENCES categories(id_category) ON DELETE SET NULL,
    id_unit INT REFERENCES units(id_unit) ON DELETE SET NULL,
    id_promotion INT REFERENCES promotions(id_promotion) ON DELETE SET NULL,
    create_by INT REFERENCES users(user_id),
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_by INT REFERENCES users(user_id),
    update_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE product_images (
    id_image SERIAL PRIMARY KEY,
    id_product INT REFERENCES products(id_product) ON DELETE CASCADE,
    url_image TEXT NULL,
    primary_image BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE price_lists (
    id_price_list SERIAL PRIMARY KEY,
    id_product INT REFERENCES products(id_product) ON DELETE CASCADE,
    price_type VARCHAR(100),
    selling_price NUMERIC(15, 2) NOT NULL,
    min_quantity INT,
    max_quantity INT,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================================
-- 4. BẢNG GIỎ HÀNG (CART)
-- ========================================================

CREATE TABLE carts (
    id_cart SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    status INT DEFAULT 1,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE cart_details (
    id_cart_detail SERIAL PRIMARY KEY,
    id_cart INT REFERENCES carts(id_cart) ON DELETE CASCADE,
    id_product INT REFERENCES products(id_product) ON DELETE CASCADE,
    id_unit INT REFERENCES units(id_unit) ON DELETE SET NULL,
    quantity INT NOT NULL DEFAULT 1,
    price NUMERIC(15, 2),
    selected BOOLEAN DEFAULT TRUE,
    status INT DEFAULT 1
);

-- ========================================================
-- 5. BẢNG ĐƠN HÀNG & ĐÁNH GIÁ (ORDER)
-- ========================================================

CREATE TABLE orders (
    id_order SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) ON DELETE SET NULL,
    id_address INT REFERENCES addresses(id_address) ON DELETE SET NULL,
    order_type VARCHAR(100),
    subtotal NUMERIC(15, 2),
    discount_price NUMERIC(15, 2),
    total_price NUMERIC(15, 2) NOT NULL,
    status INT DEFAULT 1,
    status_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    note TEXT,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_details (
    id_order_detail SERIAL PRIMARY KEY,
    id_product INT REFERENCES products(id_product) ON DELETE SET NULL,
    id_order INT REFERENCES orders(id_order) ON DELETE CASCADE,
    product_name VARCHAR(255),
    quantity INT NOT NULL,
    unit_price NUMERIC(15, 2) NOT NULL,
    line_total NUMERIC(15, 2) NOT NULL,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reviews (
    id_review SERIAL PRIMARY KEY,
    id_order_detail INT REFERENCES order_details(id_order_detail) ON DELETE CASCADE,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    star INT CHECK (star >= 1 AND star <= 5),
    comment TEXT,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================================
-- 6. BẢNG THANH TOÁN & HOÀN TIỀN
-- ========================================================

CREATE TABLE payments (
    id_payment SERIAL PRIMARY KEY,
    id_order INT REFERENCES orders(id_order) ON DELETE CASCADE,
    id_payment_method INT REFERENCES payment_methods(id_payment_method) ON DELETE SET NULL,
    amount NUMERIC(15, 2) NOT NULL,
    status INT DEFAULT 1,
    transaction_code VARCHAR(255),
    payment_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    note TEXT,
    create_by INT REFERENCES users(user_id),
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE refunds (
    id_refund SERIAL PRIMARY KEY,
    id_payment INT REFERENCES payments(id_payment) ON DELETE CASCADE,
    amount NUMERIC(15, 2) NOT NULL,
    note TEXT,
    status INT DEFAULT 1,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================================
-- 7. BẢNG CHĂM SÓC KHÁCH HÀNG (CHAT)
-- ========================================================

CREATE TABLE conversations (
    id_conversation SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    staff_id INT REFERENCES users(user_id) ON DELETE SET NULL,
    type VARCHAR(100),
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
    id_messages SERIAL PRIMARY KEY,
    id_conversation INT REFERENCES conversations(id_conversation) ON DELETE CASCADE,
    sender_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    sender_type VARCHAR(50),
    content TEXT NOT NULL,
    message_type VARCHAR(50),
    id_product INT REFERENCES products(id_product) ON DELETE SET NULL,
    status INT DEFAULT 1,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

