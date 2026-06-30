package com.ioc.internship.service.impl;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.request.UserLoginSdi;
import com.ioc.internship.dto.request.UserRegisterSdi;
import com.ioc.internship.dto.response.UserLoginSdo;
import com.ioc.internship.entity.User;
import com.ioc.internship.entity.Role;
import com.ioc.internship.repository.UserRepository;
import com.ioc.internship.repository.RoleRepository;
import com.ioc.internship.security.jwt.JwtUtils;
import com.ioc.internship.service.UserService;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class UserServiceImpl implements UserService {

    @Value("${app.frontend.url}")
    private String frontendUrl;

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder bCryptPasswordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final JavaMailSender mailSender;
    private final RoleRepository roleRepository;

    public UserServiceImpl(UserRepository userRepository,
            BCryptPasswordEncoder bCryptPasswordEncoder,
            AuthenticationManager authenticationManager,
            JwtUtils jwtUtils,
            JavaMailSender mailSender,
            RoleRepository roleRepository) {
        this.userRepository = userRepository;
        this.bCryptPasswordEncoder = bCryptPasswordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtils = jwtUtils;
        this.mailSender = mailSender;
        this.roleRepository = roleRepository;
    }

    @Override
    public UserLoginSdo register(UserRegisterSdi request) throws Exception {
        User userFind = userRepository.findByEmail(request.getEmail()).orElse(null);
        if (userFind != null) {
            throw new Exception(TextBundle.getText("err.email.exists"));
        }
        User user = new User();
        user.setUsername(request.getUsername() != null ? request.getUsername() : request.getEmail());
        user.setEmail(request.getEmail());
        user.setPassword(bCryptPasswordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        user.setGender(request.getGender());
        user.setPhone(request.getPhone());

        if (request.getDob() != null && !request.getDob().isEmpty()) {
            try {
                if (request.getDob().contains(SystemConstants.ISO_DATE_TIME_DELIMITER)) {
                    user.setDob(java.time.ZonedDateTime.parse(request.getDob()).toLocalDate());
                } else {
                    user.setDob(java.time.LocalDate.parse(request.getDob()));
                }
            } catch (Exception e) {
                System.err.println(TextBundle.getText("log.parse.dob.error") + e.getMessage());
            }
        }

        Role defaultRole = roleRepository.findByRoleName("ROLE_USER")
                .orElseGet(() -> roleRepository.save(new Role("ROLE_USER")));
        user.setRoles(java.util.Collections.singleton(defaultRole));

        user = userRepository.save(user);

        String jwt = jwtUtils.generateJwtTokenFromUsername(user.getEmail());
        String roleStr = "customer";

        return UserLoginSdo.builder()
                .accessToken(jwt)
                .refreshToken(jwt)
                .user(new UserLoginSdo.UserDto(
                        String.valueOf(user.getId()),
                        user.getEmail(),
                        user.getFullName() != null ? user.getFullName() : user.getUsername(),
                        roleStr))
                .build();
    }

    @Override
    public UserLoginSdo login(UserLoginSdi request) throws Exception {
        System.out.println(TextBundle.getText("log.login.start"));
        System.out.println(
                TextBundle.getText("log.login.email") + (request != null ? request.getEmail() : "null request"));
        System.out.println(TextBundle.getText("log.login.pass.len")
                + (request != null && request.getPassword() != null ? request.getPassword().length() : "null"));
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateJwtToken(authentication);

            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new Exception(TextBundle.getText("err.user.not.found")));

            if (user.getIsActive() != null && !user.getIsActive()) {
                throw new Exception(TextBundle.getText("err.user.inactive"));
            }

            String roleStr = "customer";
            if (user.getRoles() != null && !user.getRoles().isEmpty()) {
                String rawRole = user.getRoles().iterator().next().getRoleName();
                roleStr = rawRole.replace("ROLE_", "").toLowerCase();
            }
            if (roleStr.equals("user"))
                roleStr = "customer";

            System.out.println(TextBundle.getText("log.login.success"));
            return UserLoginSdo.builder()
                    .accessToken(jwt)
                    .refreshToken(jwt)
                    .user(new UserLoginSdo.UserDto(
                            String.valueOf(user.getId()),
                            user.getEmail(),
                            user.getFullName() != null ? user.getFullName() : user.getUsername(),
                            roleStr))
                    .build();
        } catch (Exception e) {
            System.err.println(TextBundle.getText("log.login.exception"));
            e.printStackTrace();
            throw new Exception(TextBundle.getText("err.auth.invalid") + " (" + e.getMessage() + ")");
        }
    }

    @Override
    public void forgotPassword(String email) throws Exception {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new Exception(TextBundle.getText("err.email.not.found")));

        String token = UUID.randomUUID().toString();
        user.setResetToken(token);
        user.setResetTokenExpiry(LocalDateTime.now().plusHours(SystemConstants.TOKEN_VALIDITY_HOURS));
        userRepository.save(user);

        System.out.println(
                TextBundle.getText("log.reset.token") + email + TextBundle.getText("log.reset.token.is") + token);

        try {
            String resetUrl = frontendUrl + "/reset-password?token=" + token;
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject(TextBundle.getText("email.subject.reset"));
            message.setText(TextBundle.getText("email.greeting")
                    + (user.getFullName() != null ? user.getFullName() : user.getUsername())
                    + TextBundle.getText("email.body.reset.1") +
                    resetUrl + TextBundle.getText("email.body.reset.2"));

            mailSender.send(message);
            System.out.println(TextBundle.getText("log.email.send.success") + email);
        } catch (Exception e) {
            System.err.println(TextBundle.getText("log.email.send.error") + e.getMessage());
        }
    }

    @Override
    public void validateResetToken(String token) throws Exception {
        User user = userRepository.findByResetToken(token)
                .orElseThrow(() -> new Exception(TextBundle.getText("err.token.invalid")));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new Exception(TextBundle.getText("err.token.expired"));
        }
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void resetPassword(String token, String newPassword) throws Exception {
        User user = userRepository.findByResetToken(token)
                .orElseThrow(() -> new Exception(TextBundle.getText("err.token.invalid")));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new Exception(TextBundle.getText("err.token.expired"));
        }

        user.setPassword(bCryptPasswordEncoder.encode(newPassword));
        user.setResetToken(null);
        user.setResetTokenExpiry(LocalDateTime.now().minusDays(1));
        userRepository.save(user);
    }
}
