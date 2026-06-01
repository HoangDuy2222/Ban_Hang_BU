package com.ioc.internship.common.constants;

public final class SystemConstants {
    private SystemConstants() {}

    public static final String DEFAULT_ROLE = "ROLE_USER";
    public static final String ADMIN_ROLE = "ROLE_ADMIN";
    public static final int TOKEN_VALIDITY_HOURS = 1;

    // Security & CORS
    public static final String API_USERS_PATTERN = "/users/**";
    public static final String CORS_ALLOWED_ORIGIN_NEXT = "http://localhost:3000";
    public static final String CORS_ALLOWED_ORIGIN_VITE = "http://localhost:5173";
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
}
