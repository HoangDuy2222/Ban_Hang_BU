package com.ioc.internship;

import com.ioc.internship.common.constants.SystemConstants;
import java.util.TimeZone;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class Application {
    public static void main(String[] args) {
        String timezone = System.getenv().getOrDefault("APP_TIMEZONE", SystemConstants.DEFAULT_TIMEZONE);
        TimeZone.setDefault(TimeZone.getTimeZone(timezone));
        SpringApplication.run(Application.class, args);
    }
}
