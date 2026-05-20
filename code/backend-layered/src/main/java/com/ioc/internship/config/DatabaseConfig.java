package com.ioc.internship.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.transaction.annotation.EnableTransactionManagement;

@Configuration
@EnableTransactionManagement
@EnableJpaRepositories(basePackages = "com.ioc.internship.repository")
public class DatabaseConfig {
    // Cấu hình mở rộng cho các nguồn dữ liệu phức tạp hoặc đa cơ sở dữ liệu
}
