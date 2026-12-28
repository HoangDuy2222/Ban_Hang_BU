-- Database: dshop_db

-- ========================================================
-- 1. BẢNG ĐỘC LẬP (Không phụ thuộc khóa ngoại)
-- ========================================================

CREATE TABLE roles (
    id_role BIGSERIAL PRIMARY KEY,
    role_name VARCHAR(100) NOT NULL
);

CREATE TABLE categories (
    id_category BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    image TEXT,
    description TEXT,
    parent_id BIGINT REFERENCES categories(id_category) ON DELETE CASCADE,
    status INT DEFAULT 1,
    create_by BIGINT,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_by BIGINT,
    update_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE units (
    id_unit BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE promotions (
    id_promotion BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    image TEXT,
    description TEXT,
    promotion_value NUMERIC(15, 2),
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    status INTEGER DEFAULT 1 NOT NULL
);

CREATE TABLE payment_methods (
    id_payment_method BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    api_endpoint VARCHAR(255),
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ========================================================
-- 2. BẢNG NGƯỜI DÙNG & PHÂN QUYỀN
-- ========================================================

CREATE TABLE users (
    user_id BIGSERIAL PRIMARY KEY,
    username VARCHAR(100),
    full_name VARCHAR(255) NOT NULL,
    dob DATE,
    gender VARCHAR(50),
    phone VARCHAR(20),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    reset_token VARCHAR(255),
    reset_token_expiry TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    status INT DEFAULT 1,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_role (
    id_role BIGINT REFERENCES roles(id_role) ON DELETE CASCADE,
    user_id BIGINT REFERENCES users(user_id) ON DELETE CASCADE,
    PRIMARY KEY (id_role, user_id)
);

CREATE TABLE addresses (
    id_address BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(user_id) ON DELETE CASCADE,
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
    id_product BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE,
    origin VARCHAR(100),
    brand VARCHAR(100),
    price NUMERIC(15, 2) NOT NULL,
    promotion_price NUMERIC(15, 2),
    quantity INT DEFAULT 0,
    description TEXT,
    detail TEXT,
    video_url VARCHAR(255),
    status INT DEFAULT 1,
    star INT DEFAULT 0,
    id_category BIGINT REFERENCES categories(id_category) ON DELETE SET NULL,
    id_unit BIGINT REFERENCES units(id_unit) ON DELETE SET NULL,
    id_promotion BIGINT REFERENCES promotions(id_promotion) ON DELETE SET NULL,
    create_by BIGINT REFERENCES users(user_id),
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_by BIGINT REFERENCES users(user_id),
    update_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE product_images (
    id_image BIGSERIAL PRIMARY KEY,
    id_product BIGINT REFERENCES products(id_product) ON DELETE CASCADE,
    url_image TEXT NULL,
    primary_image BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE price_lists (
    id_price_list BIGSERIAL PRIMARY KEY,
    id_product BIGINT REFERENCES products(id_product) ON DELETE CASCADE,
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
    id_cart BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(user_id) ON DELETE CASCADE,
    status INT DEFAULT 1,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE cart_details (
    id_cart_detail BIGSERIAL PRIMARY KEY,
    id_cart BIGINT REFERENCES carts(id_cart) ON DELETE CASCADE,
    id_product BIGINT REFERENCES products(id_product) ON DELETE CASCADE,
    id_unit BIGINT REFERENCES units(id_unit) ON DELETE SET NULL,
    quantity INT NOT NULL DEFAULT 1,
    price NUMERIC(15, 2),
    selected BOOLEAN DEFAULT TRUE,
    status INT DEFAULT 1,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================================
-- 5. BẢNG ĐƠN HÀNG & ĐÁNH GIÁ (ORDER)
-- ========================================================

CREATE TABLE orders (
    id_order BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(user_id) ON DELETE SET NULL,
    id_address BIGINT REFERENCES addresses(id_address) ON DELETE SET NULL,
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
    id_order_detail BIGSERIAL PRIMARY KEY,
    id_product BIGINT REFERENCES products(id_product) ON DELETE SET NULL,
    id_order BIGINT REFERENCES orders(id_order) ON DELETE CASCADE,
    product_name VARCHAR(255),
    quantity INT NOT NULL,
    unit_price NUMERIC(15, 2) NOT NULL,
    line_total NUMERIC(15, 2) NOT NULL,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reviews (
    id_review BIGSERIAL PRIMARY KEY,
    id_order_detail BIGINT REFERENCES order_details(id_order_detail) ON DELETE CASCADE,
    user_id BIGINT REFERENCES users(user_id) ON DELETE CASCADE,
    star INT CHECK (star >= 1 AND star <= 5),
    comment TEXT,
    admin_response TEXT,
    status INT DEFAULT 1,
    response_date TIMESTAMP,
    last_modified_date TIMESTAMP,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================================
-- 6. BẢNG THANH TOÁN & HOÀN TIỀN
-- ========================================================

CREATE TABLE payments (
    id_payment BIGSERIAL PRIMARY KEY,
    id_order BIGINT REFERENCES orders(id_order) ON DELETE CASCADE,
    id_payment_method BIGINT REFERENCES payment_methods(id_payment_method) ON DELETE SET NULL,
    amount NUMERIC(15, 2) NOT NULL,
    status INT DEFAULT 1,
    transaction_code VARCHAR(255),
    payment_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    note TEXT,
    create_by BIGINT REFERENCES users(user_id),
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE refunds (
    id_refund BIGSERIAL PRIMARY KEY,
    id_payment BIGINT REFERENCES payments(id_payment) ON DELETE CASCADE,
    amount NUMERIC(15, 2) NOT NULL,
    note TEXT,
    status INT DEFAULT 1,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================================
-- 7. BẢNG CHĂM SÓC KHÁCH HÀNG (CHAT)
-- ========================================================

CREATE TABLE conversations (
    id_conversation BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(user_id) ON DELETE CASCADE,
    staff_id BIGINT REFERENCES users(user_id) ON DELETE SET NULL,
    type VARCHAR(100),
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
    id_messages BIGSERIAL PRIMARY KEY,
    id_conversation BIGINT REFERENCES conversations(id_conversation) ON DELETE CASCADE,
    sender_id BIGINT REFERENCES users(user_id) ON DELETE CASCADE,
    sender_type VARCHAR(50),
    content TEXT NOT NULL,
    message_type VARCHAR(50),
    id_product BIGINT REFERENCES products(id_product) ON DELETE SET NULL,
    status INT DEFAULT 1,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================================
-- 8. BẢNG QUẢN LÝ KHO (INVENTORY)
-- ========================================================

CREATE TABLE inventory_receipts (
    id_receipt BIGSERIAL PRIMARY KEY,
    user_id BIGINT,
    total_value NUMERIC(38, 2),
    note TEXT,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE inventory_receipt_details (
    id_receipt_detail BIGSERIAL PRIMARY KEY,
    id_receipt BIGINT,
    id_product BIGINT,
    quantity INT NOT NULL,
    price NUMERIC(38, 2) NOT NULL,
    total_value NUMERIC(38, 2) NOT NULL,
    note TEXT,
    CONSTRAINT fk_receipt FOREIGN KEY (id_receipt) REFERENCES inventory_receipts (id_receipt),
    CONSTRAINT fk_product FOREIGN KEY (id_product) REFERENCES products (id_product)
);

-- ========================================================
-- 9. BẢNG QUẢN LÝ TIN TỨC & BÀI VIẾT (NEWS / BLOG)
-- ========================================================

CREATE TABLE news_categories (
    id_news_category BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(180) UNIQUE NOT NULL,
    badge_theme VARCHAR(50) DEFAULT 'blue',
    status INT DEFAULT 1,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE news_articles (
    id_article BIGSERIAL PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    slug VARCHAR(550) UNIQUE NOT NULL,
    summary TEXT,
    content TEXT NOT NULL,
    thumbnail_url TEXT,
    image_caption VARCHAR(500),
    medical_note TEXT,
    author_name VARCHAR(150) NOT NULL,
    author_avatar TEXT,
    id_news_category BIGINT REFERENCES news_categories(id_news_category) ON DELETE SET NULL,
    tags TEXT,
    reading_minutes INT DEFAULT 4,
    view_count BIGINT DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    status INT DEFAULT 1,
    published_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    create_by BIGINT REFERENCES users(user_id) ON DELETE SET NULL,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_by BIGINT REFERENCES users(user_id) ON DELETE SET NULL,
    update_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE news_article_products (
    id_article BIGINT REFERENCES news_articles(id_article) ON DELETE CASCADE,
    id_product BIGINT REFERENCES products(id_product) ON DELETE CASCADE,
    PRIMARY KEY (id_article, id_product)
);

CREATE TABLE newsletter_subscribers (
    id_subscriber BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    status INT DEFAULT 1,
    create_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_news_articles_status ON news_articles(status);
CREATE INDEX idx_news_articles_category ON news_articles(id_news_category);
CREATE INDEX idx_news_articles_slug ON news_articles(slug);
