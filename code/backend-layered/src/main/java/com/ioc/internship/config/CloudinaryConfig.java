package com.ioc.internship.config;

import com.cloudinary.Cloudinary;
import com.ioc.internship.common.constants.SystemConstants;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.HashMap;
import java.util.Map;

@Configuration
public class CloudinaryConfig {

    @Value("${cloudinary.cloud-name}")
    private String cloudName;

    @Value("${cloudinary.api-key}")
    private String apiKey;

    @Value("${cloudinary.api-secret}")
    private String apiSecret;

    @Bean
    public Cloudinary cloudinary() {
        Map<String, String> config = new HashMap<>();
        config.put(SystemConstants.CLOUDINARY_CLOUD_NAME, cloudName);
        config.put(SystemConstants.CLOUDINARY_API_KEY, apiKey);
        config.put(SystemConstants.CLOUDINARY_API_SECRET, apiSecret);
        return new Cloudinary(config);
    }
}
