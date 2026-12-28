package com.ioc.internship.service;

import java.util.List;
import java.util.Map;

/**
 * Định nghĩa các hàm (Function Declarations) và bộ thực thi (Tool Executor)
 * cho Gemini Function Calling trong hệ thống trợ lý AI DShop.
 */
public interface AiToolService {

    /**
     * Trả về danh sách khai báo hàm theo chuẩn Gemini REST API (tools[].functionDeclarations).
     */
    List<Map<String, Object>> getFunctionDeclarations();

    /**
     * Thực thi một hàm do AI yêu cầu và trả về kết quả dạng JSON Object (Map) cho functionResponse.
     *
     * @param functionName Tên hàm AI gọi
     * @param args         Tham số AI truyền vào
     * @param userEmail    Email người dùng đã xác thực từ SecurityContext (null nếu là khách vãng lai)
     * @return Map kết quả trả về cho Gemini
     */
    Map<String, Object> executeTool(String functionName, Map<String, Object> args, String userEmail);
}
