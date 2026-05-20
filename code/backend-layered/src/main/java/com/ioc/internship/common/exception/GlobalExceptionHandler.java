package com.ioc.internship.common.exception;

import com.ioc.internship.common.constants.ErrorCodes;
import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(CustomBusinessException.class)
    public ResponseEntity<Map<String, Object>> handleCustomBusinessException(CustomBusinessException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
                SystemConstants.KEY_SUCCESS, false,
                SystemConstants.KEY_ERROR_CODE, ex.getErrorCode(),
                SystemConstants.KEY_MESSAGE, ex.getMessage()
        ));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationExceptions(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(error -> 
            errors.put(error.getField(), error.getDefaultMessage())
        );
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
                SystemConstants.KEY_SUCCESS, false,
                SystemConstants.KEY_ERROR_CODE, ErrorCodes.VALIDATION_ERROR,
                SystemConstants.KEY_MESSAGE, TextBundle.getText("err.validation"),
                SystemConstants.KEY_ERRORS, errors
        ));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneralException(Exception ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
                SystemConstants.KEY_SUCCESS, false,
                SystemConstants.KEY_ERROR_CODE, ErrorCodes.INTERNAL_SERVER_ERROR,
                SystemConstants.KEY_MESSAGE, ex.getMessage() != null ? ex.getMessage() : TextBundle.getText("err.sys.500")
        ));
    }
}
