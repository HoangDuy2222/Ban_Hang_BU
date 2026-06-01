package com.ioc.internship.common.exception;

public class CustomBusinessException extends RuntimeException {
    private final String errorCode;

    public CustomBusinessException(String errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
    }

    public String getErrorCode() {
        return errorCode;
    }
}
