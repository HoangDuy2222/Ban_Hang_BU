package com.ioc.internship.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@ConfigurationProperties(prefix = "gemini.search")
public class GeminiSearchProperties {

    private List<String> priorityDomains = new ArrayList<>();
    private List<String> trustedDomains = new ArrayList<>();

    public List<String> getPriorityDomains() {
        return priorityDomains;
    }

    public void setPriorityDomains(List<String> priorityDomains) {
        this.priorityDomains = priorityDomains != null ? priorityDomains : new ArrayList<>();
    }

    public List<String> getTrustedDomains() {
        return trustedDomains;
    }

    public void setTrustedDomains(List<String> trustedDomains) {
        this.trustedDomains = trustedDomains != null ? trustedDomains : new ArrayList<>();
    }
}
