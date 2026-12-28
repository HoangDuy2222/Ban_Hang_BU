package com.ioc.internship.common.utils;

import org.springframework.core.io.ClassPathResource;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public final class ResourceTextLoader {
    private static final Map<String, String> CACHE = new ConcurrentHashMap<>();

    private ResourceTextLoader() {}

    public static String loadClasspathText(String path) {
        if (path == null || path.isBlank()) {
            return "";
        }
        return CACHE.computeIfAbsent(path.trim(), key -> {
            ClassPathResource resource = new ClassPathResource(key);
            try (InputStream is = resource.getInputStream()) {
                return new String(is.readAllBytes(), StandardCharsets.UTF_8);
            } catch (IOException e) {
                throw new IllegalStateException("Cannot load resource: " + key, e);
            }
        });
    }

    public static String renderTemplate(String templatePath, Map<String, String> variables) {
        String result = loadClasspathText(templatePath);
        if (variables != null) {
            for (Map.Entry<String, String> entry : variables.entrySet()) {
                String placeholder = "{{" + entry.getKey() + "}}";
                String value = entry.getValue() != null ? entry.getValue() : "";
                result = result.replace(placeholder, value);
            }
        }
        return result;
    }
}
