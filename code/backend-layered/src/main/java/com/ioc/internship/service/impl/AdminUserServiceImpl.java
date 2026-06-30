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
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminUserServiceImpl implements AdminUserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final BCryptPasswordEncoder bCryptPasswordEncoder;

    public AdminUserServiceImpl(UserRepository userRepository, RoleRepository roleRepository, BCryptPasswordEncoder bCryptPasswordEncoder) {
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

        if (request.getDob() != null && !request.getDob().isEmpty()) {
            try {
                if (request.getDob().contains(SystemConstants.ISO_DATE_TIME_DELIMITER)) {
                    user.setDob(java.time.ZonedDateTime.parse(request.getDob()).toLocalDate());
                } else {
                    user.setDob(LocalDate.parse(request.getDob()));
                }
            } catch (Exception e) {
                System.err.println("Error parsing dob: " + e.getMessage());
            }
        }

        String roleName = request.getRole() != null ? "ROLE_" + request.getRole().toUpperCase() : "ROLE_USER";
        Role role = roleRepository.findByRoleName(roleName).orElseGet(() -> roleRepository.save(new Role(roleName)));
        user.setRoles(new java.util.HashSet<>(java.util.Collections.singleton(role)));

        User savedUser = userRepository.save(user);
        return mapToDto(savedUser);
    }

    @Override
    public UserManagementDto updateUser(Long id, UpdateUserRequest request) throws Exception {
        User user = userRepository.findById(id).orElseThrow(() -> new Exception(TextBundle.getText("err.user.not.found.general")));
        
        user.setFullName(request.getFullName());
        user.setGender(request.getGender());
        user.setPhone(request.getPhone());
        
        if (request.getDob() != null && !request.getDob().isEmpty()) {
            try {
                if (request.getDob().contains(SystemConstants.ISO_DATE_TIME_DELIMITER)) {
                    user.setDob(java.time.ZonedDateTime.parse(request.getDob()).toLocalDate());
                } else {
                    user.setDob(LocalDate.parse(request.getDob()));
                }
            } catch (Exception e) {
                System.err.println("Error parsing dob: " + e.getMessage());
            }
        } else {
            user.setDob(null);
        }

        String roleName = request.getRole() != null ? "ROLE_" + request.getRole().toUpperCase() : "ROLE_USER";
        Role role = roleRepository.findByRoleName(roleName).orElseGet(() -> roleRepository.save(new Role(roleName)));
        user.setRoles(new java.util.HashSet<>(java.util.Collections.singleton(role)));

        User savedUser = userRepository.save(user);
        return mapToDto(savedUser);
    }

    @Override
    public void updateUserStatus(Long id, UpdateUserStatusRequest request) throws Exception {
        User user = userRepository.findById(id).orElseThrow(() -> new Exception(TextBundle.getText("err.user.not.found.general")));
        user.setIsActive(request.getIsActive());
        userRepository.save(user);
    }

    @Override
    public void deleteUser(Long id) throws Exception {
        User user = userRepository.findById(id).orElseThrow(() -> new Exception(TextBundle.getText("err.user.not.found.general")));
        // Check constraints logic could be added here if needed (e.g. check orders)
        userRepository.delete(user);
    }

    private UserManagementDto mapToDto(User user) {
        String roleStr = "user";
        if (user.getRoles() != null && !user.getRoles().isEmpty()) {
            String rawRole = user.getRoles().iterator().next().getRoleName();
            roleStr = rawRole.replace("ROLE_", "").toLowerCase();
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
