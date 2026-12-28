package com.ioc.internship.service;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.common.utils.ResourceTextLoader;
import com.ioc.internship.dto.ChatMessageDto;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.BooleanSupplier;
import java.util.function.Consumer;

@Service
public class GeminiClient {

    private static final Logger log = LoggerFactory.getLogger(GeminiClient.class);
    private static final String GENERATE_URL_FMT = "%s/%s:generateContent?key=%s";
    private static final String STREAM_GENERATE_URL_FMT = "%s/%s:streamGenerateContent?alt=sse&key=%s";
    private static final String ROLE_USER = "user";
    private static final String ROLE_MODEL = "model";

    @Value("${gemini.base-url:https://generativelanguage.googleapis.com/v1beta/models}")
    private String geminiBaseUrl;

    @Value("${gemini.api-key}")
    private String apiKey;

    @Value("${gemini.model}")
    private String modelName;

    @Value("${gemini.max-tool-iterations:6}")
    private int maxToolIterations;

    @Value("${gemini.connect-timeout-seconds:15}")
    private int connectTimeoutSeconds;

    @Value("${gemini.stream-timeout-seconds:90}")
    private int streamTimeoutSeconds;

    @Value("${gemini.system-instruction-path:prompts/gemini-system-instruction.txt}")
    private String systemInstructionPath;

    @Value("${app.brand.name:DSHOP}")
    private String brandName;

    private final AiToolService aiToolService;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private HttpClient httpClient;

    @Autowired
    public GeminiClient(AiToolService aiToolService) {
        this.aiToolService = aiToolService;
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }

    @PostConstruct
    public void init() {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(connectTimeoutSeconds))
                .build();
    }

    public String generateContent(List<ChatMessageDto> history, String systemContext) {
        return generateContent(history, systemContext, null);
    }

    public String generateContent(List<ChatMessageDto> history, String systemContext, String userEmail) {
        if (apiKey == null || apiKey.isEmpty()) {
            log.error(TextBundle.getText("log.gemini.missing.key"));
            return TextBundle.getText("err.ai.missing.api.key");
        }

        try {
            String url = String.format(GENERATE_URL_FMT, normalizedBaseUrl(), modelName, apiKey);
            GeminiRequest requestBody = buildGeminiRequest(history, systemContext);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            for (int step = 0; step <= maxToolIterations; step++) {
                HttpEntity<GeminiRequest> entity = new HttpEntity<>(requestBody, headers);
                log.info(TextBundle.getText("log.gemini.calling"),
                        step + 1, modelName, requestBody.getContents().size());

                ResponseEntity<GeminiResponse> responseEntity = restTemplate.postForEntity(url, entity, GeminiResponse.class);
                GeminiResponse response = responseEntity.getBody();

                if (response == null || response.getCandidates() == null || response.getCandidates().isEmpty()) {
                    break;
                }

                GeminiResponse.Candidate candidate = response.getCandidates().get(0);
                if (candidate.getContent() == null || candidate.getContent().getParts() == null
                        || candidate.getContent().getParts().isEmpty()) {
                    break;
                }

                List<GeminiPart> parts = candidate.getContent().getParts();
                List<GeminiPart> functionCallParts = parts.stream()
                        .filter(p -> p.getFunctionCall() != null)
                        .toList();

                if (!functionCallParts.isEmpty() && step < maxToolIterations) {
                    GeminiContent modelTurn = new GeminiContent();
                    modelTurn.setRole(ROLE_MODEL);
                    modelTurn.setParts(new ArrayList<>(parts));
                    requestBody.getContents().add(modelTurn);

                    List<GeminiPart> responseParts = executeFunctionCalls(functionCallParts, userEmail);
                    requestBody.getContents().add(new GeminiContent(ROLE_USER, responseParts));
                    continue;
                }

                StringBuilder textBuilder = new StringBuilder();
                for (GeminiPart part : parts) {
                    if (Boolean.TRUE.equals(part.getThought())) {
                        continue;
                    }
                    if (part.getText() != null) {
                        textBuilder.append(part.getText());
                    }
                }

                if (!textBuilder.isEmpty()) {
                    return textBuilder.toString();
                }
                break;
            }

            log.warn(TextBundle.getText("log.gemini.empty.response"));
            return TextBundle.getText("err.ai.empty.response");

        } catch (Exception e) {
            log.error(TextBundle.getText("log.gemini.error"), e.getMessage(), e);
            return TextBundle.getText("err.ai.connection.failed");
        }
    }

    public String streamGenerateContent(
            List<ChatMessageDto> history,
            String systemContext,
            Consumer<String> onChunk,
            BooleanSupplier isCancelled
    ) {
        return streamGenerateContent(history, systemContext, null, onChunk, isCancelled);
    }

    public String streamGenerateContent(
            List<ChatMessageDto> history,
            String systemContext,
            String userEmail,
            Consumer<String> onChunk,
            BooleanSupplier isCancelled
    ) {
        if (apiKey == null || apiKey.isEmpty()) {
            log.error(TextBundle.getText("log.gemini.missing.key"));
            String fallback = TextBundle.getText("err.ai.missing.api.key");
            if (onChunk != null) {
                onChunk.accept(fallback);
            }
            return fallback;
        }

        StringBuilder fullResponse = new StringBuilder();
        try {
            String url = String.format(STREAM_GENERATE_URL_FMT, normalizedBaseUrl(), modelName, apiKey);
            GeminiRequest requestBody = buildGeminiRequest(history, systemContext);

            for (int step = 0; step <= maxToolIterations; step++) {
                if (isCancelled != null && isCancelled.getAsBoolean()) {
                    break;
                }

                String jsonBody = objectMapper.writeValueAsString(requestBody);
                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(url))
                        .timeout(Duration.ofSeconds(streamTimeoutSeconds))
                        .header(SystemConstants.HEADER_CONTENT_TYPE, SystemConstants.CONTENT_TYPE_JSON)
                        .header(SystemConstants.HEADER_ACCEPT, SystemConstants.CONTENT_TYPE_SSE)
                        .POST(HttpRequest.BodyPublishers.ofString(jsonBody, StandardCharsets.UTF_8))
                        .build();

                log.info(TextBundle.getText("log.gemini.streaming"),
                        step + 1, modelName, requestBody.getContents().size());
                HttpResponse<InputStream> response = httpClient.send(request, HttpResponse.BodyHandlers.ofInputStream());

                List<GeminiPart> modelTurnParts = new ArrayList<>();
                List<GeminiPart> functionCallParts = new ArrayList<>();

                try (InputStream bodyStream = response.body();
                     BufferedReader reader = new BufferedReader(new InputStreamReader(bodyStream, StandardCharsets.UTF_8))) {

                    if (response.statusCode() >= 400) {
                        StringBuilder errorBody = new StringBuilder();
                        String errLine;
                        while ((errLine = reader.readLine()) != null) {
                            errorBody.append(errLine);
                        }
                        log.error(TextBundle.getText("log.gemini.stream.http.error"), response.statusCode(), errorBody);
                        String fallback = TextBundle.getText("err.ai.connection.failed");
                        if (fullResponse.isEmpty() && onChunk != null && (isCancelled == null || !isCancelled.getAsBoolean())) {
                            onChunk.accept(fallback);
                            return fallback;
                        }
                        return fullResponse.toString();
                    }

                    String line;
                    while ((line = reader.readLine()) != null) {
                        if (isCancelled != null && isCancelled.getAsBoolean()) {
                            log.debug(TextBundle.getText("log.gemini.stream.client.disconnected"));
                            break;
                        }

                        if (!line.startsWith(SystemConstants.SSE_DATA_PREFIX)) {
                            continue;
                        }

                        String payload = line.substring(SystemConstants.SSE_DATA_PREFIX.length()).trim();
                        if (payload.isEmpty() || SystemConstants.SSE_DONE_MARKER.equals(payload)) {
                            continue;
                        }

                        GeminiResponse chunk = objectMapper.readValue(payload, GeminiResponse.class);
                        if (chunk != null && chunk.getCandidates() != null && !chunk.getCandidates().isEmpty()) {
                            GeminiResponse.Candidate candidate = chunk.getCandidates().get(0);
                            if (candidate.getContent() != null && candidate.getContent().getParts() != null) {
                                for (GeminiPart part : candidate.getContent().getParts()) {
                                    appendModelPartCompact(modelTurnParts, part);

                                    if (part.getFunctionCall() != null) {
                                        functionCallParts.add(part);
                                        continue;
                                    }

                                    if (Boolean.TRUE.equals(part.getThought())) {
                                        continue;
                                    }

                                    String text = part.getText();
                                    if (text != null && !text.isEmpty()) {
                                        fullResponse.append(text);
                                        if (onChunk != null) {
                                            onChunk.accept(text);
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                if (!functionCallParts.isEmpty() && step < maxToolIterations
                        && (isCancelled == null || !isCancelled.getAsBoolean())) {
                    requestBody.getContents().add(new GeminiContent(ROLE_MODEL, modelTurnParts));
                    List<GeminiPart> responseParts = executeFunctionCalls(functionCallParts, userEmail);
                    requestBody.getContents().add(new GeminiContent(ROLE_USER, responseParts));
                    continue;
                }

                break;
            }

            if (fullResponse.isEmpty() && (isCancelled == null || !isCancelled.getAsBoolean())) {
                log.warn(TextBundle.getText("log.gemini.stream.empty"));
                String fallback = TextBundle.getText("err.ai.empty.response");
                if (onChunk != null) {
                    onChunk.accept(fallback);
                }
                return fallback;
            }

            return fullResponse.toString();

        } catch (Exception e) {
            log.error(TextBundle.getText("log.gemini.stream.error"), e.getMessage(), e);
            if (fullResponse.isEmpty() && (isCancelled == null || !isCancelled.getAsBoolean())) {
                String fallback = TextBundle.getText("err.ai.connection.failed");
                if (onChunk != null) {
                    onChunk.accept(fallback);
                }
                return fallback;
            }
            return fullResponse.toString();
        }
    }

    private String normalizedBaseUrl() {
        return geminiBaseUrl.endsWith("/")
                ? geminiBaseUrl.substring(0, geminiBaseUrl.length() - 1)
                : geminiBaseUrl;
    }

    private List<GeminiPart> executeFunctionCalls(List<GeminiPart> functionCallParts, String userEmail) {
        List<GeminiPart> responseParts = new ArrayList<>();
        for (GeminiPart callPart : functionCallParts) {
            GeminiFunctionCall fc = callPart.getFunctionCall();
            Map<String, Object> result = aiToolService.executeTool(fc.getName(), fc.getArgs(), userEmail);
            GeminiFunctionResponse fnResponse = new GeminiFunctionResponse(fc.getId(), fc.getName(), result);
            responseParts.add(GeminiPart.fromFunctionResponse(fnResponse));
        }
        return responseParts;
    }

    private void appendModelPartCompact(List<GeminiPart> list, GeminiPart incoming) {
        if (incoming.getFunctionCall() == null
                && incoming.getFunctionResponse() == null
                && incoming.getThoughtSignature() == null
                && incoming.getThought() == null
                && incoming.getText() != null
                && incoming.getText().isEmpty()) {
            return;
        }

        if (!list.isEmpty()
                && incoming.getFunctionCall() == null
                && incoming.getFunctionResponse() == null
                && incoming.getThoughtSignature() == null
                && incoming.getText() != null) {
            GeminiPart prev = list.get(list.size() - 1);
            if (prev.getFunctionCall() == null
                    && prev.getFunctionResponse() == null
                    && prev.getThoughtSignature() == null
                    && prev.getText() != null
                    && Objects.equals(prev.getThought(), incoming.getThought())) {
                prev.setText(prev.getText() + incoming.getText());
                return;
            }
        }
        list.add(incoming);
    }

    private GeminiRequest buildGeminiRequest(List<ChatMessageDto> history, String systemContext) {
        GeminiRequest requestBody = new GeminiRequest();

        String systemInstructionsText = getSystemInstructions();
        if (systemContext != null && !systemContext.isBlank()) {
            systemInstructionsText = systemInstructionsText + "\n\n" + systemContext;
        }
        requestBody.setSystemInstruction(new GeminiSystemInstruction(systemInstructionsText));

        List<Map<String, Object>> declarations = aiToolService.getFunctionDeclarations();
        if (declarations != null && !declarations.isEmpty()) {
            requestBody.setTools(Collections.singletonList(new GeminiTool(declarations)));
        }

        List<GeminiContent> contents = new ArrayList<>();
        for (ChatMessageDto msg : history) {
            if (msg.getContent() == null || msg.getContent().isBlank()) {
                continue;
            }
            String role = SystemConstants.CHAT_SENDER_USER.equalsIgnoreCase(msg.getSenderType()) ? ROLE_USER : ROLE_MODEL;
            contents.add(new GeminiContent(role, msg.getContent()));
        }
        requestBody.setContents(contents);
        return requestBody;
    }

    private String getSystemInstructions() {
        return ResourceTextLoader.renderTemplate(
                systemInstructionPath,
                Map.of("BRAND_NAME", brandName)
        );
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class GeminiRequest {
        private List<GeminiContent> contents;
        private GeminiSystemInstruction systemInstruction;
        private List<GeminiTool> tools;

        public List<GeminiContent> getContents() {
            return contents;
        }

        public void setContents(List<GeminiContent> contents) {
            this.contents = contents;
        }

        public GeminiSystemInstruction getSystemInstruction() {
            return systemInstruction;
        }

        public void setSystemInstruction(GeminiSystemInstruction systemInstruction) {
            this.systemInstruction = systemInstruction;
        }

        public List<GeminiTool> getTools() {
            return tools;
        }

        public void setTools(List<GeminiTool> tools) {
            this.tools = tools;
        }
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class GeminiTool {
        private List<Map<String, Object>> functionDeclarations;

        public GeminiTool() {}

        public GeminiTool(List<Map<String, Object>> functionDeclarations) {
            this.functionDeclarations = functionDeclarations;
        }

        public List<Map<String, Object>> getFunctionDeclarations() {
            return functionDeclarations;
        }

        public void setFunctionDeclarations(List<Map<String, Object>> functionDeclarations) {
            this.functionDeclarations = functionDeclarations;
        }
    }

    public static class GeminiSystemInstruction {
        private List<GeminiPart> parts;

        public GeminiSystemInstruction() {}

        public GeminiSystemInstruction(String text) {
            this.parts = Collections.singletonList(new GeminiPart(text));
        }

        public List<GeminiPart> getParts() {
            return parts;
        }

        public void setParts(List<GeminiPart> parts) {
            this.parts = parts;
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class GeminiContent {
        private String role;
        private List<GeminiPart> parts;

        public GeminiContent() {}

        public GeminiContent(String role, String text) {
            this.role = role;
            this.parts = Collections.singletonList(new GeminiPart(text));
        }

        public GeminiContent(String role, List<GeminiPart> parts) {
            this.role = role;
            this.parts = parts;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public List<GeminiPart> getParts() {
            return parts;
        }

        public void setParts(List<GeminiPart> parts) {
            this.parts = parts;
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class GeminiPart {
        private String text;
        private Boolean thought;
        private String thoughtSignature;
        private GeminiFunctionCall functionCall;
        private GeminiFunctionResponse functionResponse;

        public GeminiPart() {}

        public GeminiPart(String text) {
            this.text = text;
        }

        public static GeminiPart fromFunctionResponse(GeminiFunctionResponse response) {
            GeminiPart part = new GeminiPart();
            part.setFunctionResponse(response);
            return part;
        }

        public String getText() {
            return text;
        }

        public void setText(String text) {
            this.text = text;
        }

        public Boolean getThought() {
            return thought;
        }

        public void setThought(Boolean thought) {
            this.thought = thought;
        }

        public String getThoughtSignature() {
            return thoughtSignature;
        }

        public void setThoughtSignature(String thoughtSignature) {
            this.thoughtSignature = thoughtSignature;
        }

        public GeminiFunctionCall getFunctionCall() {
            return functionCall;
        }

        public void setFunctionCall(GeminiFunctionCall functionCall) {
            this.functionCall = functionCall;
        }

        public GeminiFunctionResponse getFunctionResponse() {
            return functionResponse;
        }

        public void setFunctionResponse(GeminiFunctionResponse functionResponse) {
            this.functionResponse = functionResponse;
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class GeminiFunctionCall {
        private String id;
        private String name;
        private Map<String, Object> args;

        public GeminiFunctionCall() {}

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public Map<String, Object> getArgs() {
            return args;
        }

        public void setArgs(Map<String, Object> args) {
            this.args = args;
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class GeminiFunctionResponse {
        private String id;
        private String name;
        private Map<String, Object> response;

        public GeminiFunctionResponse() {}

        public GeminiFunctionResponse(String id, String name, Map<String, Object> response) {
            this.id = id;
            this.name = name;
            this.response = response;
        }

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public Map<String, Object> getResponse() {
            return response;
        }

        public void setResponse(Map<String, Object> response) {
            this.response = response;
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class GeminiResponse {
        private List<Candidate> candidates;

        public List<Candidate> getCandidates() {
            return candidates;
        }

        public void setCandidates(List<Candidate> candidates) {
            this.candidates = candidates;
        }

        @JsonIgnoreProperties(ignoreUnknown = true)
        public static class Candidate {
            private GeminiContent content;
            private String finishReason;

            public GeminiContent getContent() {
                return content;
            }

            public void setContent(GeminiContent content) {
                this.content = content;
            }

            public String getFinishReason() {
                return finishReason;
            }

            public void setFinishReason(String finishReason) {
                this.finishReason = finishReason;
            }
        }
    }
}
