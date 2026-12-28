package com.ioc.internship.common.constants;

public final class SystemConstants {
    private SystemConstants() {
    }

    // Timezone & Encoding
    public static final String DEFAULT_TIMEZONE = "Asia/Ho_Chi_Minh";
    public static final String UTF_8 = "UTF-8";
    public static final String DEFAULT_LOCALE_VI = "vi";

    // Roles & Auth Principals
    public static final String ROLE_PREFIX = "ROLE_";
    public static final String DEFAULT_ROLE = "ROLE_USER";
    public static final String ADMIN_ROLE = "ROLE_ADMIN";
    public static final String STAFF_ROLE = "ROLE_STAFF";
    public static final String ROLE_NAME_USER = "user";
    public static final String ROLE_NAME_CUSTOMER = "customer";
    public static final String ANONYMOUS_USER = "anonymousUser";
    public static final String GUEST_LABEL_CODE = "GUEST";

    // Token & Cookie Defaults
    public static final int TOKEN_VALIDITY_HOURS = 1;
    public static final String DEFAULT_JWT_COOKIE_NAME = "pharmaflow_token";
    public static final String DEFAULT_COOKIE_PATH = "/";

    // API Base Paths & Patterns
    public static final String API_USERS_BASE = "/users";
    public static final String API_USERS_PATTERN = "/users/**";
    public static final String API_PRODUCTS_BASE = "/api/v1/products";
    public static final String API_PRODUCTS_PATTERN = "/api/v1/products/**";
    public static final String API_CATEGORIES_BASE = "/api/v1/categories";
    public static final String API_CATEGORIES_PATTERN = "/api/v1/categories/**";
    public static final String API_NEWS_BASE = "/api/v1/news";
    public static final String API_NEWS_PATTERN = "/api/v1/news/**";
    public static final String API_PAYMENT_BASE = "/api/v1/payment";
    public static final String API_PAYMENT_PATTERN = "/api/v1/payment/**";
    public static final String API_CHAT_BASE = "/api/v1/chat";
    public static final String API_CHAT_GUEST_PATTERN = "/api/v1/chat/guest/**";
    public static final String API_CHAT_STAFF_PREFIX = "/api/v1/chat/staff";
    public static final String API_ORDERS_BASE = "/api/v1/orders";
    public static final String API_REVIEWS_BASE = "/api/v1/reviews";
    public static final String API_UPLOAD_BASE = "/api/v1/upload";
    public static final String API_ADMIN_ORDERS_BASE = "/api/v1/admin/orders";
    public static final String API_ADMIN_PROMOTIONS_BASE = "/api/v1/admin/promotions";
    public static final String API_ADMIN_REVIEWS_BASE = "/api/v1/admin/reviews";
    public static final String API_ADMIN_USERS_BASE = "/api/v1/admin/users";
    public static final String API_ADMIN_INVENTORY_BASE = "/api/v1/admin/inventory";
    public static final String API_ADMIN_NEWS_BASE = "/api/v1/admin/news";

    // Cart API Paths
    public static final String CART_API_BASE = "/api/v1/cart";
    public static final String CART_API_ADD = "/add";
    public static final String CART_API_ITEM = "/item/{itemId}";
    public static final String CART_API_CLEAR = "/clear";

    // CORS & HTTP Headers
    public static final String CORS_ALLOWED_WILDCARD = "*";
    public static final String CORS_PATTERN = "/**";
    public static final String AUTH_HEADER = "Authorization";
    public static final String BEARER_PREFIX = "Bearer ";
    public static final String HEADER_X_FORWARDED_FOR = "X-Forwarded-For";
    public static final String HEADER_CACHE_CONTROL = "Cache-Control";
    public static final String HEADER_CACHE_CONTROL_NO_CACHE = "no-cache, no-transform";
    public static final String HEADER_X_ACCEL_BUFFERING = "X-Accel-Buffering";
    public static final String HEADER_VALUE_NO = "no";
    public static final String HEADER_CONTENT_TYPE = "Content-Type";
    public static final String HEADER_ACCEPT = "Accept";
    public static final String CONTENT_TYPE_JSON_UTF8 = "application/json;charset=UTF-8";
    public static final String CONTENT_TYPE_JSON = "application/json";
    public static final String CONTENT_TYPE_SSE = "text/event-stream";
    public static final String HEADER_LOCATION = "Location";

    // Common JSON / Map Response Keys
    public static final String KEY_SUCCESS = "success";
    public static final String KEY_DATA = "data";
    public static final String KEY_MESSAGE = "message";
    public static final String KEY_ERROR = "error";
    public static final String KEY_ERROR_CODE = "errorCode";
    public static final String KEY_ERRORS = "errors";
    public static final String KEY_ITEMS = "items";
    public static final String KEY_VALID = "valid";
    public static final String KEY_URL = "url";
    public static final String KEY_PAYMENT_URL = "paymentUrl";
    public static final String KEY_EMAIL = "email";
    public static final String KEY_TOKEN = "token";
    public static final String KEY_NEW_PASSWORD = "newPassword";
    public static final String KEY_PASSWORD = "password";
    public static final String KEY_NAME = "name";
    public static final String KEY_SELLING_PRICE = "sellingPrice";
    public static final String KEY_SESSION_ID = "sessionId";

    // Cloudinary Config Keys
    public static final String CLOUDINARY_CLOUD_NAME = "cloud_name";
    public static final String CLOUDINARY_API_KEY = "api_key";
    public static final String CLOUDINARY_API_SECRET = "api_secret";

    // Date & Formatting
    public static final String ISO_DATE_TIME_DELIMITER = "T";
    public static final String DISPLAY_DATE_TIME_FORMAT = "dd/MM/yyyy HH:mm";
    public static final String CODE_FIVE_DIGIT_FORMAT = "%05d";
    public static final String LABEL_NA = "N/A";

    // Pagination & Sorting Defaults
    public static final String DEFAULT_PAGE_ONE_STR = "1";
    public static final String DEFAULT_PAGE_ZERO_STR = "0";
    public static final String DEFAULT_PAGE_SIZE_STR = "10";
    public static final String DEFAULT_PRODUCT_PAGE_SIZE_STR = "8";
    public static final int DEFAULT_PAGE_SIZE = 10;
    public static final int DEFAULT_PRODUCT_PAGE_SIZE = 8;
    public static final int FEATURED_HOME_LIMIT = 8;
    public static final int RELATED_PRODUCTS_FETCH_LIMIT = 6;
    public static final int RELATED_PRODUCTS_LIMIT = 5;
    public static final String SORT_DIR_DESC = "desc";
    public static final String SORT_FIELD_CREATED_DATE = "createdDate";
    public static final String SORT_FIELD_ID_PROMOTION = "idPromotion";
    public static final String SORT_PRICE_ASC = "price_asc";
    public static final String SORT_PRICE_DESC = "price_desc";
    public static final String SORT_RATING_DESC = "rating_desc";
    public static final String SORT_NEWEST = "newest";

    // Entity General Status
    public static final int STATUS_INACTIVE = 0;
    public static final int STATUS_ACTIVE = 1;

    // Order Statuses & Types
    public static final int ORDER_STATUS_PENDING = 1;
    public static final int ORDER_STATUS_PROCESSING = 2;
    public static final int ORDER_STATUS_SHIPPING = 3;
    public static final int ORDER_STATUS_COMPLETED = 4;
    public static final int ORDER_STATUS_CANCELLED = 5;
    public static final String ORDER_TYPE_COD = "COD";
    public static final String ORDER_TYPE_RETAIL = "RETAIL";
    public static final String DEFAULT_ORDER_CODE_PREFIX = "PF-";
    public static final String DEFAULT_ADJUST_CODE_PREFIX = "ADJ-";

    // Inventory Transaction Types
    public static final String TRANSACTION_TYPE_RECEIPT = "RECEIPT";
    public static final String TRANSACTION_TYPE_ORDER = "ORDER";

    // Review Statuses & Rating Limits
    public static final int REVIEW_STATUS_UNRESPONDED = 1;
    public static final int REVIEW_STATUS_RESPONDED = 2;
    public static final int REVIEW_STATUS_MODIFIED = 3;
    public static final int MIN_STAR = 1;
    public static final int FEATURED_MIN_STAR = 4;
    public static final int MAX_STAR = 5;

    // Promotion Stats Keys
    public static final String PROMO_STAT_RUNNING = "running";
    public static final String PROMO_STAT_UPCOMING = "upcoming";
    public static final String PROMO_STAT_TOTAL_USED = "totalUsed";
    public static final String PROMO_STAT_PRODUCTS_WITH_PROMOTION = "productsWithPromotion";

    // Chat Constants
    public static final int CHAT_MESSAGE_MAX_LENGTH = 2000;
    public static final String CHAT_TYPE_AI = "AI";
    public static final String CHAT_TYPE_STAFF = "STAFF";
    public static final String CHAT_TYPE_STAFF_CLOSED = "STAFF_CLOSED";
    public static final String CHAT_SENDER_USER = "USER";
    public static final String CHAT_SENDER_AI = "AI";
    public static final String CHAT_SENDER_STAFF = "STAFF";
    public static final String CHAT_SENDER_SYSTEM = "SYSTEM";
    public static final String CHAT_MSG_TYPE_TEXT = "TEXT";
    public static final String CHAT_STATUS_IDLE = "IDLE";
    public static final String CHAT_STATUS_WAITING = "WAITING";
    public static final String CHAT_STATUS_PENDING = "PENDING";
    public static final String CHAT_STATUS_ACTIVE = "ACTIVE";
    public static final String CHAT_STATUS_CLOSED = "CLOSED";
    public static final String SSE_EVENT_CHUNK = "chunk";
    public static final String SSE_EVENT_PRODUCT = "product";
    public static final String SSE_EVENT_DONE = "done";
    public static final String SSE_EVENT_ERROR = "error";
    public static final String SSE_DATA_PREFIX = "data:";
    public static final String SSE_DONE_MARKER = "[DONE]";

    // VNPay & Crypto Constants
    public static final String HMAC_SHA512_ALGORITHM = "HmacSHA512";
    public static final long VNP_AMOUNT_MULTIPLIER = 100L;
    public static final String VNP_DEFAULT_IP = "127.0.0.1";
    public static final String VNP_DATE_FORMAT = "yyyyMMddHHmmss";
    public static final String VNP_SUCCESS_CODE = "00";
    public static final int VNP_PAYMENT_SUCCESS = 1;
    public static final int VNP_PAYMENT_FAILED = 0;
    public static final int VNP_PAYMENT_INVALID_SIGNATURE = -1;
    public static final String VNP_PARAM_VERSION = "vnp_Version";
    public static final String VNP_PARAM_COMMAND = "vnp_Command";
    public static final String VNP_PARAM_TMN_CODE = "vnp_TmnCode";
    public static final String VNP_PARAM_AMOUNT = "vnp_Amount";
    public static final String VNP_PARAM_CURR_CODE = "vnp_CurrCode";
    public static final String VNP_PARAM_TXN_REF = "vnp_TxnRef";
    public static final String VNP_PARAM_ORDER_INFO = "vnp_OrderInfo";
    public static final String VNP_PARAM_ORDER_TYPE = "vnp_OrderType";
    public static final String VNP_PARAM_LOCALE = "vnp_Locale";
    public static final String VNP_PARAM_RETURN_URL = "vnp_ReturnUrl";
    public static final String VNP_PARAM_IP_ADDR = "vnp_IpAddr";
    public static final String VNP_PARAM_CREATE_DATE = "vnp_CreateDate";
    public static final String VNP_PARAM_EXPIRE_DATE = "vnp_ExpireDate";
    public static final String VNP_PARAM_SECURE_HASH = "vnp_SecureHash";
    public static final String VNP_PARAM_SECURE_HASH_TYPE = "vnp_SecureHashType";
    public static final String VNP_PARAM_TRANSACTION_STATUS = "vnp_TransactionStatus";
    public static final String VNP_REDIRECT_SUCCESS_QUERY = "?vnpay_status=success&orderId=";
    public static final String VNP_REDIRECT_FAILED_QUERY = "?vnpay_status=failed";

    // News / Blog Constants
    public static final int NEWS_STATUS_DRAFT = 0;
    public static final int NEWS_STATUS_PUBLISHED = 1;
    public static final int NEWS_STATUS_HIDDEN = 2;
    public static final String ARTICLE_CODE_PREFIX = "#ART-";
    public static final int ARTICLE_CODE_OFFSET = 2000;
    public static final String DEFAULT_NEWS_PAGE_SIZE_STR = "6";
    public static final int DEFAULT_NEWS_PAGE_SIZE = 6;
    public static final String DEFAULT_ADMIN_NEWS_PAGE_SIZE_STR = "5";
    public static final int DEFAULT_ADMIN_NEWS_PAGE_SIZE = 5;
    public static final int NEWS_LATEST_TOP_LIMIT = 10;
    public static final int NEWS_SUB_FEATURED_LIMIT = 2;
    public static final int NEWS_MOST_READ_LIMIT = 4;
    public static final int NEWS_RELATED_LIMIT = 4;
    public static final int NEWS_SUGGESTED_PRODUCTS_LIMIT = 3;
    public static final int DEFAULT_READING_MINUTES = 4;
    public static final int WORDS_PER_MINUTE = 200;
    public static final String NEWS_BADGE_BLUE = "blue";
    public static final String NEWS_BADGE_GREEN = "green";
    public static final String NEWS_BADGE_ORANGE = "orange";
    public static final String SORT_FIELD_ID_ARTICLE = "idArticle";
    public static final String SORT_FIELD_PUBLISHED_DATE = "publishedDate";
}
