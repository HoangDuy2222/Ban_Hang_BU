package com.ioc.internship.service.impl;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.request.CreateUserRequest;
import com.ioc.internship.dto.request.UpdateUserRequest;
import com.ioc.internship.dto.request.UpdateUserStatusRequest;
import com.ioc.internship.dto.response.UserManagementDto;
import com.ioc.internship.entity.Role;
import com.ioc.internship.entity.User;
import com.ioc.internship.repository.RoleRepository;
import com.ioc.internship.repository.UserRepository;
import com.ioc.internship.service.AdminUserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
public class AdminUserServiceImpl implements AdminUserService {

    private static final Logger log = LoggerFactory.getLogger(AdminUserServiceImpl.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final BCryptPasswordEncoder bCryptPasswordEncoder;

    public AdminUserServiceImpl(
            UserRepository userRepository,
            RoleRepository roleRepository,
            BCryptPasswordEncoder bCryptPasswordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.bCryptPasswordEncoder = bCryptPasswordEncoder;
    }

    @Override
    public List<UserManagementDto> getAllUsers() throws Exception {
        return userRepository.findAll().stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    public UserManagementDto createUser(CreateUserRequest request) throws Exception {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new Exception(TextBundle.getText("err.email.exists"));
        }

        User user = new User();
        user.setUsername(request.getUsername() != null ? request.getUsername() : request.getEmail());
        user.setEmail(request.getEmail());
        user.setPassword(bCryptPasswordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        user.setGender(request.getGender());
        user.setPhone(request.getPhone());
        user.setIsActive(true);
        applyDob(user, request.getDob(), false);

        String roleName = resolveRoleName(request.getRole());
        Role role = roleRepository.findByRoleName(roleName).orElseGet(() -> roleRepository.save(new Role(roleName)));
        user.setRoles(new HashSet<>(Collections.singleton(role)));

        User savedUser = userRepository.save(user);
        return mapToDto(savedUser);
    }

    @Override
    public UserManagementDto updateUser(Long id, UpdateUserRequest request) throws Exception {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new Exception(TextBundle.getText("err.user.not.found.general")));

        user.setFullName(request.getFullName());
        user.setGender(request.getGender());
        user.setPhone(request.getPhone());
        applyDob(user, request.getDob(), true);

        String roleName = resolveRoleName(request.getRole());
        Role role = roleRepository.findByRoleName(roleName).orElseGet(() -> roleRepository.save(new Role(roleName)));
        user.setRoles(new HashSet<>(Collections.singleton(role)));

        User savedUser = userRepository.save(user);
        return mapToDto(savedUser);
    }

    @Override
    public void updateUserStatus(Long id, UpdateUserStatusRequest request) throws Exception {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new Exception(TextBundle.getText("err.user.not.found.general")));
        user.setIsActive(request.getIsActive());
        userRepository.save(user);
    }

    @Override
    public void deleteUser(Long id) throws Exception {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new Exception(TextBundle.getText("err.user.not.found.general")));
        userRepository.delete(user);
    }

    private String resolveRoleName(String rawRole) {
        if (rawRole == null || rawRole.isBlank()) {
            return SystemConstants.DEFAULT_ROLE;
        }
        String upper = rawRole.trim().toUpperCase(Locale.ROOT);
        return upper.startsWith(SystemConstants.ROLE_PREFIX) ? upper : SystemConstants.ROLE_PREFIX + upper;
    }

    private void applyDob(User user, String dob, boolean clearWhenEmpty) {
        if (dob != null && !dob.isEmpty()) {
            try {
                if (dob.contains(SystemConstants.ISO_DATE_TIME_DELIMITER)) {
                    user.setDob(ZonedDateTime.parse(dob).toLocalDate());
                } else {
                    user.setDob(LocalDate.parse(dob));
                }
            } catch (Exception e) {
                log.warn("{}{}", TextBundle.getText("log.parse.dob.error"), e.getMessage());
            }
        } else if (clearWhenEmpty) {
            user.setDob(null);
        }
    }

    private UserManagementDto mapToDto(User user) {
        String roleStr = SystemConstants.ROLE_NAME_USER;
        if (user.getRoles() != null && !user.getRoles().isEmpty()) {
            String rawRole = user.getRoles().iterator().next().getRoleName();
            roleStr = rawRole.replace(SystemConstants.ROLE_PREFIX, "").toLowerCase(Locale.ROOT);
        }

        return new UserManagementDto(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getGender(),
                user.getDob(),
                user.getPhone(),
                roleStr,
                user.getIsActive() != null ? user.getIsActive() : true
        );
    }
}
