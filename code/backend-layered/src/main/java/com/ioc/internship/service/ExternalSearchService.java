package com.ioc.internship.service;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.common.utils.ResourceTextLoader;
import com.ioc.internship.config.GeminiSearchProperties;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ExternalSearchService {

    private static final Logger log = LoggerFactory.getLogger(ExternalSearchService.class);
    private static final String UNVERIFIED_MARKER = "[NO_VERIFIED_INFO]";
    private static final String GENERATE_CONTENT_PATH_FMT = "%s/%s:generateContent?key=%s";
    private static final String GROUNDING_REDIRECT_MARKER = "grounding-api-redirect";
    private static final String WWW_PREFIX = "www.";
    private static final String SOURCE_VERIFIED_MEDICAL = "VERIFIED_MEDICAL_SOURCES";
    private static final String ERROR_NO_VERIFIED_SOURCE = "NO_VERIFIED_MEDICAL_SOURCE";

    @Value("${gemini.base-url:https://generativelanguage.googleapis.com/v1beta/models}")
    private String geminiBaseUrl;

    @Value("${gemini.api-key}")
    private String apiKey;

    @Value("${gemini.model}")
    private String modelName;

    @Value("${gemini.search-model:gemini-2.5-flash}")
    private String searchModelName;

    @Value("${gemini.fallback-search-model:gemini-2.5-flash}")
    private String fallbackSearchModel;

    @Value("${gemini.connect-timeout-seconds:15}")
    private int connectTimeoutSeconds;

    @Value("${gemini.request-timeout-seconds:45}")
    private int requestTimeoutSeconds;

    @Value("${gemini.redirect-timeout-seconds:4}")
    private int redirectTimeoutSeconds;

    @Value("${gemini.external-search-instruction-path:prompts/external-search-system-instruction.txt}")
    private String externalSearchInstructionPath;

    @Value("${app.brand.name:DSHOP}")
    private String brandName;

    private final GeminiSearchProperties searchProperties;
    private final ObjectMapper objectMapper;
    private HttpClient httpClient;
    private HttpClient noRedirectHttpClient;
    private Set<String> trustedMedicalDomains = Collections.emptySet();
    private String siteRestrictedFilter = "";

    public ExternalSearchService(GeminiSearchProperties searchProperties) {
        this.searchProperties = searchProperties;
        this.objectMapper = new ObjectMapper();
    }

    @PostConstruct
    public void init() {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(connectTimeoutSeconds))
                .build();
        this.noRedirectHttpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(redirectTimeoutSeconds))
                .followRedirects(HttpClient.Redirect.NEVER)
                .build();

        if (searchProperties.getTrustedDomains() != null) {
            this.trustedMedicalDomains = searchProperties.getTrustedDomains().stream()
                    .filter(Objects::nonNull)
                    .map(d -> d.trim().toLowerCase(Locale.ROOT))
                    .filter(d -> !d.isEmpty())
                    .collect(Collectors.toCollection(LinkedHashSet::new));
        }

        if (searchProperties.getPriorityDomains() != null && !searchProperties.getPriorityDomains().isEmpty()) {
            String joined = searchProperties.getPriorityDomains().stream()
                    .filter(Objects::nonNull)
                    .map(String::trim)
                    .filter(d -> !d.isEmpty())
                    .map(d -> "site:" + d)
                    .collect(Collectors.joining(" OR "));
            if (!joined.isEmpty()) {
                this.siteRestrictedFilter = "(" + joined + ")";
            }
        }
    }

    public Map<String, Object> searchExternalInfo(String query, String productContext) {
        if (apiKey == null || apiKey.isBlank()) {
            return unverifiedResponse(query, TextBundle.getText("err.ext.search.unconfigured"));
        }

        if (query == null || query.isBlank()) {
            return unverifiedResponse("", TextBundle.getText("err.ext.search.empty.query"));
        }

        String cleanQuery = query.trim();
        String contextualPrompt = cleanQuery;
        if (productContext != null && !productContext.isBlank()) {
            contextualPrompt = contextualPrompt + " (" + productContext.trim() + ")";
        }

        try {
            if (!siteRestrictedFilter.isEmpty()) {
                String siteFilteredQuery = contextualPrompt + " " + siteRestrictedFilter;
                VerifiedSearchResult strictResult = executeGroundedSearch(siteFilteredQuery);
                if (strictResult != null && strictResult.isVerified()) {
                    return buildVerifiedMap(cleanQuery, strictResult);
                }
            }

            VerifiedSearchResult broadResult = executeGroundedSearch(
                    contextualPrompt + TextBundle.getText("ext.search.broad.suffix")
            );
            if (broadResult != null && broadResult.isVerified() && broadResult.onlyTrustedOrMajorityTrusted()) {
                return buildVerifiedMap(cleanQuery, broadResult);
            }

            log.info(TextBundle.getText("log.ext.search.no.trusted"), cleanQuery);
            return unverifiedResponse(cleanQuery, TextBundle.getText("err.ext.search.no.verified.source"));

        } catch (Exception e) {
            log.error(TextBundle.getText("log.ext.search.error"), cleanQuery, e.getMessage(), e);
            return unverifiedResponse(cleanQuery, TextBundle.getText("err.ext.search.execution.failed"));
        }
    }

    private VerifiedSearchResult executeGroundedSearch(String searchPrompt) throws Exception {
        String targetModel = (searchModelName != null && !searchModelName.isBlank())
                ? searchModelName.trim()
                : modelName;
        return executeGroundedSearchWithModel(searchPrompt, targetModel, true);
    }

    private VerifiedSearchResult executeGroundedSearchWithModel(
            String searchPrompt,
            String targetModel,
            boolean allowFallback
    ) throws Exception {
        String normalizedBaseUrl = geminiBaseUrl.endsWith("/")
                ? geminiBaseUrl.substring(0, geminiBaseUrl.length() - 1)
                : geminiBaseUrl;
        String url = String.format(GENERATE_CONTENT_PATH_FMT, normalizedBaseUrl, targetModel, apiKey);

        String systemInstruction = ResourceTextLoader.renderTemplate(
                externalSearchInstructionPath,
                Map.of(
                        "BRAND_NAME", brandName,
                        "UNVERIFIED_MARKER", UNVERIFIED_MARKER
                )
        );

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("systemInstruction", Map.of(
                "parts", List.of(Map.of("text", systemInstruction))
        ));
        payload.put("contents", List.of(
                Map.of(
                        "role", "user",
                        "parts", List.of(Map.of("text", searchPrompt))
                )
        ));
        payload.put("tools", List.of(Map.of("google_search", Collections.emptyMap())));

        String jsonBody = objectMapper.writeValueAsString(payload);
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(requestTimeoutSeconds))
                .header(SystemConstants.HEADER_CONTENT_TYPE, SystemConstants.CONTENT_TYPE_JSON)
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody, StandardCharsets.UTF_8))
                .build();

        log.info(TextBundle.getText("log.ext.search.calling"), targetModel, searchPrompt);
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));

        if (response.statusCode() >= 400) {
            log.warn(TextBundle.getText("log.ext.search.http.error"),
                    targetModel, response.statusCode(), response.body());
            if (allowFallback
                    && (response.statusCode() == 400 || response.statusCode() == 404 || response.statusCode() == 429)
                    && fallbackSearchModel != null
                    && !fallbackSearchModel.isBlank()
                    && !fallbackSearchModel.equalsIgnoreCase(targetModel)) {
                log.info(TextBundle.getText("log.ext.search.fallback.model"), fallbackSearchModel);
                return executeGroundedSearchWithModel(searchPrompt, fallbackSearchModel.trim(), false);
            }
            return null;
        }

        GroundedResponse parsed = objectMapper.readValue(response.body(), GroundedResponse.class);
        if (parsed == null || parsed.candidates == null || parsed.candidates.isEmpty()) {
            return null;
        }

        GroundedCandidate candidate = parsed.candidates.get(0);
        StringBuilder answerBuilder = new StringBuilder();
        if (candidate.content != null && candidate.content.parts != null) {
            for (GroundedPart part : candidate.content.parts) {
                if (Boolean.TRUE.equals(part.thought)) {
                    continue;
                }
                if (part.text != null) {
                    answerBuilder.append(part.text);
                }
            }
        }

        String answer = answerBuilder.toString().trim();
        if (answer.isEmpty() || answer.contains(UNVERIFIED_MARKER)) {
            return new VerifiedSearchResult("", List.of(), 0);
        }

        Set<String> trustedDomainsFound = new LinkedHashSet<>();
        int totalChunks = 0;

        if (candidate.groundingMetadata != null && candidate.groundingMetadata.groundingChunks != null) {
            for (GroundingChunk chunk : candidate.groundingMetadata.groundingChunks) {
                if (chunk.web == null) {
                    continue;
                }
                totalChunks++;

                String matchedDomain = matchTrustedDomain(chunk.web.title, chunk.web.uri);
                if (matchedDomain != null) {
                    trustedDomainsFound.add(matchedDomain);
                }
            }
        }

        log.info(TextBundle.getText("log.ext.search.verified.stats"), totalChunks, trustedDomainsFound);
        return new VerifiedSearchResult(answer, new ArrayList<>(trustedDomainsFound), totalChunks);
    }

    private String matchTrustedDomain(String title, String uri) {
        String matchedFromTitle = findAllowedDomainInCandidateString(title);
        if (matchedFromTitle != null) {
            return matchedFromTitle;
        }

        String matchedFromUri = findAllowedDomainInUri(uri);
        if (matchedFromUri != null) {
            return matchedFromUri;
        }

        if (uri != null && uri.contains(GROUNDING_REDIRECT_MARKER)) {
            String resolvedLocation = resolveRedirectLocation(uri);
            if (resolvedLocation != null) {
                return findAllowedDomainInUri(resolvedLocation);
            }
        }

        return null;
    }

    private String findAllowedDomainInCandidateString(String candidateText) {
        if (candidateText == null || candidateText.isBlank()) {
            return null;
        }
        String cleaned = candidateText.trim().toLowerCase(Locale.ROOT);
        if (cleaned.startsWith(WWW_PREFIX)) {
            cleaned = cleaned.substring(WWW_PREFIX.length());
        }

        for (String trusted : trustedMedicalDomains) {
            if (cleaned.equals(trusted) || cleaned.endsWith("." + trusted)) {
                return trusted;
            }
        }
        return null;
    }

    private String findAllowedDomainInUri(String rawUri) {
        if (rawUri == null || rawUri.isBlank()) {
            return null;
        }
        try {
            String host = URI.create(rawUri.trim()).getHost();
            if (host == null) {
                return null;
            }
            return findAllowedDomainInCandidateString(host);
        } catch (Exception e) {
            return null;
        }
    }

    private String resolveRedirectLocation(String redirectUrl) {
        try {
            HttpRequest headReq = HttpRequest.newBuilder()
                    .uri(URI.create(redirectUrl))
                    .timeout(Duration.ofSeconds(redirectTimeoutSeconds))
                    .method("HEAD", HttpRequest.BodyPublishers.noBody())
                    .build();
            HttpResponse<Void> resp = noRedirectHttpClient.send(headReq, HttpResponse.BodyHandlers.discarding());
            return resp.headers().firstValue(SystemConstants.HEADER_LOCATION).orElse(null);
        } catch (Exception e) {
            log.debug(TextBundle.getText("log.ext.search.redirect.failed"), redirectUrl, e.getMessage());
            return null;
        }
    }

    private Map<String, Object> buildVerifiedMap(String query, VerifiedSearchResult result) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put(SystemConstants.KEY_SUCCESS, true);
        map.put("verified", true);
        map.put("source", SOURCE_VERIFIED_MEDICAL);
        map.put("query", query);
        map.put("trustedMedicalSources", result.trustedSources());
        map.put("information", result.answer());
        return map;
    }

    private Map<String, Object> unverifiedResponse(String query, String reason) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put(SystemConstants.KEY_SUCCESS, false);
        map.put("verified", false);
        map.put(SystemConstants.KEY_ERROR, ERROR_NO_VERIFIED_SOURCE);
        map.put("query", query != null ? query : "");
        map.put(SystemConstants.KEY_MESSAGE, reason);
        return map;
    }

    private record VerifiedSearchResult(String answer, List<String> trustedSources, int totalChunks) {
        boolean isVerified() {
            return answer != null && !answer.isBlank() && trustedSources != null && !trustedSources.isEmpty();
        }

        boolean onlyTrustedOrMajorityTrusted() {
            if (!isVerified() || totalChunks <= 0) {
                return false;
            }
            return trustedSources.size() * 2 >= totalChunks;
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private static class GroundedResponse {
        public List<GroundedCandidate> candidates;
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private static class GroundedCandidate {
        public GroundedContent content;
        public GroundingMetadata groundingMetadata;
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private static class GroundedContent {
        public List<GroundedPart> parts;
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private static class GroundedPart {
        public String text;
        public Boolean thought;
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private static class GroundingMetadata {
        public List<GroundingChunk> groundingChunks;
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private static class GroundingChunk {
        public WebSource web;
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private static class WebSource {
        public String uri;
        public String title;
    }
}
