package com.ioc.internship.common.constants;

public final class RegexConstants {
    private RegexConstants() {}

    public static final String EMAIL_REGEX = "^[A-Za-z0-9+_.-]+@(.+)$";
    public static final String PHONE_REGEX = "^0[0-9]{9}$";
    public static final String PASSWORD_REGEX = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#^()_\\-+=.])[A-Za-z\\d@$!%*?&#^()_\\-+=.]{8,}$";
}
