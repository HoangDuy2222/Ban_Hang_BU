erDiagram
    %% ==========================================
    %% BẢNG ĐỘC LẬP
    %% ==========================================
    roles {
        INT id_role PK
        VARCHAR role_name
    }
    categories {
        INT id_category PK
        VARCHAR name
        TEXT image
        TEXT description
        INT status
        INT create_by
        TIMESTAMP create_date
        INT update_by
        TIMESTAMP update_date
    }
    units {
        INT id_unit PK
        VARCHAR name
    }
    promotions {
        INT id_promotion PK
        VARCHAR name
        TEXT image
        TEXT description
        NUMERIC promotion_value
        TIMESTAMP start_date
        TIMESTAMP end_date
    }
    payment_methods {
        INT id_payment_method PK
        VARCHAR name
        VARCHAR api_endpoint
        TIMESTAMP created_date
    }
    banners {
        INT id PK
        TEXT url_banner
        VARCHAR position
    }

    %% ==========================================
    %% NGƯỜI DÙNG & PHÂN QUYỀN
    %% ==========================================
    users {
        INT user_id PK
        VARCHAR full_name
        DATE date
        VARCHAR gender
        VARCHAR email
        VARCHAR password
        VARCHAR phone
        INT status
        TIMESTAMP create_date
        TIMESTAMP update_date
    }
    user_role {
        INT id_role PK, FK
        INT user_id PK, FK
    }
    addresses {
        INT id_address PK
        INT user_id FK
        VARCHAR full_name
        VARCHAR phone
        VARCHAR email
        TEXT address
        BOOLEAN is_default
    }

    %% ==========================================
    %% SẢN PHẨM & GIÁ CẢ
    %% ==========================================
    products {
        INT id_product PK
        VARCHAR name
        VARCHAR sku
        VARCHAR origin
        VARCHAR brand
        NUMERIC price
        NUMERIC promotion_price
        INT quantity
        TEXT description
        TEXT detail
        INT status
        INT star
        INT id_category FK
        INT id_unit FK
        INT id_promotion FK
        INT create_by FK
        TIMESTAMP create_date
        INT update_by FK
        TIMESTAMP update_date
    }
    product_images {
        INT id_image PK
        INT id_product FK
        TEXT url_image
        BOOLEAN primary_image
        INT sort_order
        TIMESTAMP create_date
    }
    price_lists {
        INT id_price_list PK
        INT id_product FK
        VARCHAR price_type
        NUMERIC selling_price
        INT min_quantity
        INT max_quantity
        TIMESTAMP created_date
        TIMESTAMP update_date
    }

    %% ==========================================
    %% GIỎ HÀNG
    %% ==========================================
    carts {
        INT id_cart PK
        INT user_id FK
        INT status
        TIMESTAMP created_date
        TIMESTAMP update_date
    }
    cart_details {
        INT id_cart_detail PK
        INT id_cart FK
        INT id_product FK
        INT id_unit FK
        INT quantity
        NUMERIC price
        BOOLEAN selected
        INT status
    }

    %% ==========================================
    %% ĐƠN HÀNG & ĐÁNH GIÁ
    %% ==========================================
    orders {
        INT id_order PK
        INT user_id FK
        INT id_address FK
        VARCHAR order_type
        NUMERIC subtotal
        NUMERIC discount_price
        NUMERIC total_price
        INT status
        TIMESTAMP status_date
        TEXT note
        TIMESTAMP create_date
    }
    order_details {
        INT id_order_detail PK
        INT id_product FK
        INT id_order FK
        VARCHAR product_name
        INT quantity
        NUMERIC unit_price
        NUMERIC line_total
        TIMESTAMP create_date
        TIMESTAMP update_date
    }
    reviews {
        INT id_review PK
        INT id_order_detail FK
        INT user_id FK
        INT star
        TEXT comment
        TIMESTAMP created_date
    }

    %% ==========================================
    %% THANH TOÁN & HOÀN TIỀN
    %% ==========================================
    payments {
        INT id_payment PK
        INT id_order FK
        INT id_payment_method FK
        NUMERIC amount
        INT status
        VARCHAR transaction_code
        TIMESTAMP payment_datetime
        TEXT note
        INT create_by FK
        TIMESTAMP create_date
    }
    refunds {
        INT id_refund PK
        INT id_payment FK
        NUMERIC amount
        TEXT note
        INT status
        TIMESTAMP create_date
    }

    %% ==========================================
    %% CHĂM SÓC KHÁCH HÀNG
    %% ==========================================
    conversations {
        INT id_conversation PK
        INT user_id FK
        INT staff_id FK
        VARCHAR type
        TIMESTAMP create_date
    }
    messages {
        INT id_messages PK
        INT id_conversation FK
        INT sender_id FK
        VARCHAR sender_type
        TEXT content
        VARCHAR message_type
        INT id_product FK
        INT status
        TIMESTAMP create_date
    }

    %% ==========================================
    %% THIẾT LẬP MỐI QUAN HỆ (RELATIONSHIPS)
    %% ==========================================
    
    %% User Relations
    roles ||--o{ user_role : "has"
    users ||--o{ user_role : "assigned_to"
    users ||--o{ addresses : "owns"
    users ||--o{ carts : "owns"
    users ||--o{ orders : "places"
    users ||--o{ reviews : "writes"
    users ||--o{ conversations : "participates_in"
    users ||--o{ messages : "sends"
    users ||--o{ products : "manages"
    users ||--o{ payments : "processes"

    %% Product Relations
    categories ||--o{ products : "contains"
    units ||--o{ products : "measures"
    units ||--o{ cart_details : "measures"
    promotions ||--o{ products : "applies_to"
    
    products ||--o{ product_images : "has"
    products ||--o{ price_lists : "has"
    products ||--o{ cart_details : "added_to"
    products ||--o{ order_details : "part_of"
    products ||--o{ messages : "referenced_in"

    %% Cart & Order Relations
    carts ||--o{ cart_details : "contains"
    addresses ||--o{ orders : "ships_to"
    orders ||--o{ order_details : "contains"
    orders ||--o{ payments : "paid_by"
    
    order_details ||--o{ reviews : "receives"
    
    %% Payment Relations
    payment_methods ||--o{ payments : "used_for"
    payments ||--o{ refunds : "has"
    
    %% Chat Relations
    conversations ||--o{ messages : "contains"