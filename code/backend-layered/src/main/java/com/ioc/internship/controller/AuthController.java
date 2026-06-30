package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.request.UserLoginSdi;
import com.ioc.internship.dto.request.UserRegisterSdi;
import com.ioc.internship.service.UserService;
import com.ioc.internship.dto.response.UserLoginSdo;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@Validated
@RequestMapping(value = "/users")
public class AuthController {
    private final UserService userService;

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
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            userService.forgotPassword(email);
            return ResponseEntity.ok(Map.of(SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.forgot.success")));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        System.out.println(TextBundle.getText("log.reset.start"));
        System.out.println(TextBundle.getText("log.reset.payload") + request);
        try {
            String token = request.get("token");
            String newPassword = request.get("newPassword");
            if (newPassword == null || newPassword.isEmpty()) {
                newPassword = request.get("password");
            }
            if (token == null || token.isEmpty()) {
                throw new Exception(TextBundle.getText("err.token.required"));
            }
            if (newPassword == null || newPassword.isEmpty()) {
                throw new Exception(TextBundle.getText("err.newpassword.required"));
            }
            userService.resetPassword(token, newPassword);
            System.out.println(TextBundle.getText("log.reset.success"));
            return ResponseEntity.ok(Map.of(SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.reset.success")));
        } catch (Exception e) {
            System.err.println(TextBundle.getText("log.reset.exception"));
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @GetMapping("/validate-reset-token")
    public ResponseEntity<?> validateResetToken(@RequestParam String token) {
        try {
            userService.validateResetToken(token);
            return ResponseEntity.ok(Map.of("valid", true));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("valid", false, SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletResponse response) {
        try {
            ResponseCookie cookie = ResponseCookie.from("pharmaflow_token", "")
                    .httpOnly(true)
                    .secure(cookieSecure)
                    .path("/")
                    .maxAge(0) // Clear cookie immediately
                    .sameSite(cookieSameSite)
                    .build();
            response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
            return ResponseEntity.ok(Map.of(SystemConstants.KEY_MESSAGE, "Logout successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    private void setTokenCookie(HttpServletResponse response, String token) {
        ResponseCookie cookie = ResponseCookie.from("pharmaflow_token", token)
                .httpOnly(true)
                .secure(cookieSecure)
                .path("/")
                .maxAge(24 * 60 * 60) // 24 hours
                .sameSite(cookieSameSite)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
