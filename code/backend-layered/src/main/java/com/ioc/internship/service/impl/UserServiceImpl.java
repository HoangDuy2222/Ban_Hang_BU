package com.ioc.internship.service.impl;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.request.UserLoginSdi;
import com.ioc.internship.dto.request.UserRegisterSdi;
import com.ioc.internship.dto.response.UserLoginSdo;
import com.ioc.internship.entity.Role;
import com.ioc.internship.entity.User;
import com.ioc.internship.repository.RoleRepository;
import com.ioc.internship.repository.UserRepository;
import com.ioc.internship.security.jwt.JwtUtils;
import com.ioc.internship.service.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZonedDateTime;
import java.util.Collections;
import java.util.Locale;
import java.util.UUID;

@Service
public class UserServiceImpl implements UserService {

    private static final Logger log = LoggerFactory.getLogger(UserServiceImpl.class);

    @Value("${app.frontend.url}")
    private String frontendUrl;

    @Value("${app.frontend.reset-password-path:/reset-password}")
    private String resetPasswordPath;

    @Value("${app.brand.name:DSHOP}")
    private String brandName;

    @Value("${app.reset-token-validity-hours:" + SystemConstants.TOKEN_VALIDITY_HOURS + "}")
    private int resetTokenValidityHours;

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder bCryptPasswordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final JavaMailSender mailSender;
    private final RoleRepository roleRepository;

    public UserServiceImpl(
            UserRepository userRepository,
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
                    user.setDob(ZonedDateTime.parse(request.getDob()).toLocalDate());
                } else {
                    user.setDob(LocalDate.parse(request.getDob()));
                }
            } catch (Exception e) {
                log.warn("{}{}", TextBundle.getText("log.parse.dob.error"), e.getMessage());
            }
        }

        Role defaultRole = roleRepository.findByRoleName(SystemConstants.DEFAULT_ROLE)
                .orElseGet(() -> roleRepository.save(new Role(SystemConstants.DEFAULT_ROLE)));
        user.setRoles(Collections.singleton(defaultRole));

        user = userRepository.save(user);

        String jwt = jwtUtils.generateJwtTokenFromUsername(user.getEmail());

        return UserLoginSdo.builder()
                .accessToken(jwt)
                .refreshToken(jwt)
                .user(new UserLoginSdo.UserDto(
                        String.valueOf(user.getId()),
                        user.getEmail(),
                        user.getFullName() != null ? user.getFullName() : user.getUsername(),
                        SystemConstants.ROLE_NAME_CUSTOMER))
                .build();
    }

    @Override
    public UserLoginSdo login(UserLoginSdi request) throws Exception {
        log.info(TextBundle.getText("log.login.start"));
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

            String roleStr = SystemConstants.ROLE_NAME_CUSTOMER;
            if (user.getRoles() != null && !user.getRoles().isEmpty()) {
                String rawRole = user.getRoles().iterator().next().getRoleName();
                roleStr = rawRole.replace(SystemConstants.ROLE_PREFIX, "").toLowerCase(Locale.ROOT);
            }
            if (SystemConstants.ROLE_NAME_USER.equals(roleStr)) {
                roleStr = SystemConstants.ROLE_NAME_CUSTOMER;
            }

            log.info(TextBundle.getText("log.login.success"));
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
            log.warn(TextBundle.getText("log.login.exception"), e);
            throw new Exception(TextBundle.getText("err.auth.invalid") + " (" + e.getMessage() + ")");
        }
    }

    @Override
    public void forgotPassword(String email) throws Exception {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new Exception(TextBundle.getText("err.email.not.found")));

        String token = UUID.randomUUID().toString();
        user.setResetToken(token);
        user.setResetTokenExpiry(LocalDateTime.now().plusHours(resetTokenValidityHours));
        userRepository.save(user);

        log.info("{}{}{}{}", TextBundle.getText("log.reset.token"), email, TextBundle.getText("log.reset.token.is"), token);

        try {
            String baseFrontendUrl = frontendUrl.endsWith("/")
                    ? frontendUrl.substring(0, frontendUrl.length() - 1)
                    : frontendUrl;
            String normalizedResetPath = resetPasswordPath.startsWith("/") ? resetPasswordPath : "/" + resetPasswordPath;
            String resetUrl = baseFrontendUrl + normalizedResetPath + "?" + SystemConstants.KEY_TOKEN + "=" + token;

            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject(TextBundle.format("email.subject.reset", brandName));
            message.setText(TextBundle.getText("email.greeting")
                    + (user.getFullName() != null ? user.getFullName() : user.getUsername())
                    + TextBundle.format("email.body.reset.1", resetTokenValidityHours)
                    + resetUrl
                    + TextBundle.format("email.body.reset.2", brandName));

            mailSender.send(message);
            log.info("{}{}", TextBundle.getText("log.email.send.success"), email);
        } catch (Exception e) {
            log.error("{}{}", TextBundle.getText("log.email.send.error"), e.getMessage());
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
    @Transactional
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
