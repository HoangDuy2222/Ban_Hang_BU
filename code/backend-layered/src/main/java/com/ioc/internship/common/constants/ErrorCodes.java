package com.ioc.internship.common.constants;

public final class ErrorCodes {
    private ErrorCodes() {}

    public static final String USER_NOT_FOUND = "ERR_USER_001";
    public static final String EMAIL_ALREADY_EXISTS = "ERR_USER_002";
    public static final String INVALID_CREDENTIALS = "ERR_AUTH_001";
    public static final String TOKEN_EXPIRED = "ERR_AUTH_002";
    public static final String TOKEN_INVALID = "ERR_AUTH_003";
    public static final String VALIDATION_ERROR = "ERR_SYS_001";
    public static final String INTERNAL_SERVER_ERROR = "ERR_SYS_500";
}
