package com.ioc.internship.common.base;

import com.ioc.internship.common.constants.SystemConstants;
import org.springframework.http.ResponseEntity;
import java.util.Map;

public abstract class BaseController {
    protected <T> ResponseEntity<Map<String, Object>> success(T data) {
        return ResponseEntity.ok(Map.of(SystemConstants.KEY_SUCCESS, true, SystemConstants.KEY_DATA, data));
    }

    protected ResponseEntity<Map<String, Object>> success(String message) {
        return ResponseEntity.ok(Map.of(SystemConstants.KEY_SUCCESS, true, SystemConstants.KEY_MESSAGE, message));
    }

    protected ResponseEntity<Map<String, Object>> error(String message, int status) {
        return ResponseEntity.status(status).body(Map.of(SystemConstants.KEY_SUCCESS, false, SystemConstants.KEY_MESSAGE, message));
    }
}
