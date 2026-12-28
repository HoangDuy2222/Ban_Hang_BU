package com.ioc.internship.common.constants;

public final class ErrorCodes {
    private ErrorCodes() {}

    public static final String USER_NOT_FOUND = "ERR_USER_001";
    public static final String EMAIL_ALREADY_EXISTS = "ERR_USER_002";
    public static final String INVALID_CREDENTIALS = "ERR_AUTH_001";
    public static final String TOKEN_EXPIRED = "ERR_AUTH_002";
    public static final String TOKEN_INVALID = "ERR_AUTH_003";
    public static final String ACCESS_DENIED = "ERR_AUTH_403";
    public static final String TOO_MANY_REQUESTS = "TOO_MANY_REQUESTS";
    public static final String VALIDATION_ERROR = "ERR_SYS_001";
    public static final String INTERNAL_SERVER_ERROR = "ERR_SYS_500";
    public static final String NEWS_NOT_FOUND = "ERR_NEWS_001";
    public static final String NEWS_CATEGORY_NOT_FOUND = "ERR_NEWS_002";
    public static final String NEWSLETTER_EMAIL_EXISTS = "ERR_NEWS_003";
}
