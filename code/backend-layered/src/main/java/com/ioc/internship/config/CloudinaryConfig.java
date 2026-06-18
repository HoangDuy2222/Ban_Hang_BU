package com.ioc.internship.config;

import com.cloudinary.Cloudinary;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.HashMap;
import java.util.Map;

@Configuration
public class CloudinaryConfig {

    @Bean
    public Cloudinary cloudinary() {
        Map<String, String> config = new HashMap<>();
        config.put("cloud_name", "dvz2mjmt1");
        config.put("api_key", "734117964522628");
        config.put("api_secret", "pUjX5e9wxtU-0zgNTMdRJXydKm0");
        return new Cloudinary(config);
    }
}
