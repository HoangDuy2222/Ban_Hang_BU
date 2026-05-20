package com.ioc.internship.config;

import org.springframework.context.annotation.Configuration;

// Ghi chú: Khi IDE tải xong thư viện springdoc-openapi từ pom.xml, bạn có thể mở comment các dòng dưới
/*
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
*/

@Configuration
public class OpenApiConfig {

    /*
    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("PharmaFlow Hybrid API")
                        .version("1.0")
                        .description("Tài liệu API cho hệ thống quản lý bán hàng Hybrid")
                        .termsOfService("http://swagger.io/terms/")
                        .license(new License().name("Apache 2.0").url("http://spring.doc.org")));
    }
    */
}
