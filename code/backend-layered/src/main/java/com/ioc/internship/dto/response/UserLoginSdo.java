package com.ioc.internship.dto.response;

public class UserLoginSdo {
    private String accessToken;
    private String refreshToken;
    private UserDto user;

    public UserLoginSdo() {}

    public UserLoginSdo(String accessToken, String refreshToken, UserDto user) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.user = user;
    }

    public static UserLoginSdoBuilder builder() {
        return new UserLoginSdoBuilder();
    }

    public static class UserLoginSdoBuilder {
        private String accessToken;
        private String refreshToken;
        private UserDto user;

        UserLoginSdoBuilder() {}

        public UserLoginSdoBuilder accessToken(String accessToken) {
            this.accessToken = accessToken;
            return this;
        }

        public UserLoginSdoBuilder refreshToken(String refreshToken) {
            this.refreshToken = refreshToken;
            return this;
        }

        public UserLoginSdoBuilder user(UserDto user) {
            this.user = user;
            return this;
        }

        public UserLoginSdo build() {
            return new UserLoginSdo(this.accessToken, this.refreshToken, this.user);
        }
    }

    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }

    public String getRefreshToken() { return refreshToken; }
    public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }

    public UserDto getUser() { return user; }
    public void setUser(UserDto user) { this.user = user; }

    public static class UserDto {
        private String id;
        private String email;
        private String fullName;
        private String role;

        public UserDto() {}

        public UserDto(String id, String email, String fullName, String role) {
            this.id = id;
            this.email = email;
            this.fullName = fullName;
            this.role = role;
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }

        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
    }
}
