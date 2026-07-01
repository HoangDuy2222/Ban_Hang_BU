package com.ioc.internship;

import java.util.TimeZone;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class Application {
    public static void main(String[] args) {
        // Set default JVM timezone to "Asia/Ho_Chi_Minh" (which is standard and supported by PostgreSQL)
        // to prevent the JDBC driver from sending "Asia/Saigon" (which PostgreSQL does not recognize).
        TimeZone.setDefault(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
        SpringApplication.run(Application.class, args);
    }
}
