package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.request.UserLoginSdi;
import com.ioc.internship.dto.request.UserRegisterSdi;
import com.ioc.internship.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@Validated
@RequestMapping(value = "/users")
public class AuthController {
    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody UserRegisterSdi request) {
        try {
            return ResponseEntity.ok(userService.register(request));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody UserLoginSdi request) {
        try {
            return ResponseEntity.ok(userService.login(request));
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

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        try {
            // Logout chỉ cần clear session/token ở client
            // Server không cần làm gì nếu dùng stateless JWT
            return ResponseEntity.ok(Map.of(SystemConstants.KEY_MESSAGE, "Logout successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }
}
