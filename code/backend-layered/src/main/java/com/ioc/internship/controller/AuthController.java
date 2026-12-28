package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.request.UserLoginSdi;
import com.ioc.internship.dto.request.UserRegisterSdi;
import com.ioc.internship.dto.response.UserLoginSdo;
import com.ioc.internship.service.UserService;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@Validated
@RequestMapping(value = SystemConstants.API_USERS_BASE)
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final UserService userService;

    @Value("${app.cookie.name:" + SystemConstants.DEFAULT_JWT_COOKIE_NAME + "}")
    private String cookieName;

    @Value("${app.cookie.path:" + SystemConstants.DEFAULT_COOKIE_PATH + "}")
    private String cookiePath;

    @Value("${app.cookie.max-age-seconds:86400}")
    private long cookieMaxAgeSeconds;

    @Value("${app.cookie.secure:false}")
    private boolean cookieSecure;

    @Value("${app.cookie.sameSite:Lax}")
    private String cookieSameSite;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody UserRegisterSdi request, HttpServletResponse response) {
        try {
            UserLoginSdo userLoginSdo = userService.register(request);
            setTokenCookie(response, userLoginSdo.getAccessToken());
            userLoginSdo.setAccessToken(null);
            userLoginSdo.setRefreshToken(null);
            return ResponseEntity.ok(userLoginSdo);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody UserLoginSdi request, HttpServletResponse response) {
        try {
            UserLoginSdo userLoginSdo = userService.login(request);
            setTokenCookie(response, userLoginSdo.getAccessToken());
            userLoginSdo.setAccessToken(null);
            userLoginSdo.setRefreshToken(null);
            return ResponseEntity.ok(userLoginSdo);
        } catch (Exception e) {
            log.warn(TextBundle.getText("log.login.exception"), e);
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        try {
            String email = request.get(SystemConstants.KEY_EMAIL);
            userService.forgotPassword(email);
            return ResponseEntity.ok(Map.of(SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.forgot.success")));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        log.info(TextBundle.getText("log.reset.start"));
        try {
            String token = request.get(SystemConstants.KEY_TOKEN);
            String newPassword = request.get(SystemConstants.KEY_NEW_PASSWORD);
            if (newPassword == null || newPassword.isEmpty()) {
                newPassword = request.get(SystemConstants.KEY_PASSWORD);
            }
            if (token == null || token.isEmpty()) {
                throw new Exception(TextBundle.getText("err.token.required"));
            }
            if (newPassword == null || newPassword.isEmpty()) {
                throw new Exception(TextBundle.getText("err.newpassword.required"));
            }
            userService.resetPassword(token, newPassword);
            log.info(TextBundle.getText("log.reset.success"));
            return ResponseEntity.ok(Map.of(SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.reset.success")));
        } catch (Exception e) {
            log.error(TextBundle.getText("log.reset.exception"), e);
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @GetMapping("/validate-reset-token")
    public ResponseEntity<?> validateResetToken(@RequestParam String token) {
        try {
            userService.validateResetToken(token);
            return ResponseEntity.ok(Map.of(SystemConstants.KEY_VALID, true));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                    SystemConstants.KEY_VALID, false,
                    SystemConstants.KEY_MESSAGE, e.getMessage()
            ));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletResponse response) {
        try {
            ResponseCookie cookie = ResponseCookie.from(cookieName, "")
                    .httpOnly(true)
                    .secure(cookieSecure)
                    .path(cookiePath)
                    .maxAge(0)
                    .sameSite(cookieSameSite)
                    .build();
            response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
            return ResponseEntity.ok(Map.of(SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.logout.success")));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    private void setTokenCookie(HttpServletResponse response, String token) {
        ResponseCookie cookie = ResponseCookie.from(cookieName, token)
                .httpOnly(true)
                .secure(cookieSecure)
                .path(cookiePath)
                .maxAge(cookieMaxAgeSeconds)
                .sameSite(cookieSameSite)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
