package com.ioc.internship.common.constants;

public final class SystemConstants {
    private SystemConstants() {
    }

    public static final String DEFAULT_ROLE = "ROLE_USER";
    public static final String ADMIN_ROLE = "ROLE_ADMIN";
    public static final int TOKEN_VALIDITY_HOURS = 1;

    // Security & CORS
    public static final String API_USERS_PATTERN = "/users/**";
    public static final String CORS_ALLOWED_ORIGIN_NEXT = "https://dshop-psi.vercel.app";
    public static final String CORS_ALLOWED_ORIGIN_VITE = "https://dshop-psi.vercel.app";
    public static final String CORS_ALLOWED_WILDCARD = "*";
    public static final String CORS_PATTERN = "/**";

    // JWT Headers & Prefixes
    public static final String AUTH_HEADER = "Authorization";
    public static final String BEARER_PREFIX = "Bearer ";

    // Base Controller & Global Exception Handler Keys
    public static final String KEY_SUCCESS = "success";
    public static final String KEY_DATA = "data";
    public static final String KEY_MESSAGE = "message";
    public static final String KEY_ERROR_CODE = "errorCode";
    public static final String KEY_ERRORS = "errors";

    // Date Parsing
    public static final String ISO_DATE_TIME_DELIMITER = "T";

    // Cart Messages
    public static final String MSG_CART_GET_SUCCESS = "Lấy thông tin giỏ hàng thành công";
    public static final String MSG_CART_ADD_SUCCESS = "Thêm vào giỏ hàng thành công";
    public static final String MSG_CART_UPDATE_SUCCESS = "Cập nhật giỏ hàng thành công";
    public static final String MSG_CART_REMOVE_SUCCESS = "Xóa sản phẩm khỏi giỏ hàng thành công";
    public static final String MSG_CART_CLEAR_SUCCESS = "Xóa toàn bộ giỏ hàng thành công";

    // Cart API Paths
    public static final String CART_API_BASE = "/api/v1/cart";
    public static final String CART_API_ADD = "/add";
    public static final String CART_API_ITEM = "/item/{itemId}";
    public static final String CART_API_CLEAR = "/clear";

    // Error Messages
    public static final String ERR_USER_NOT_FOUND = "User not found";
    public static final String ERR_PRODUCT_NOT_FOUND = "Product not found";
    public static final String ERR_CART_NOT_FOUND = "Cart not found";
    public static final String ERR_CART_ITEM_NOT_FOUND = "Cart item not found";
    public static final String ERR_UNAUTHORIZED = "Unauthorized";
    public static final String ERR_NOT_LOGGED_IN = "Chưa đăng nhập";
    public static final String ERR_ANONYMOUS_USER = "anonymousUser";
}
