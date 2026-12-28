package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.dto.AdminOrderOverviewDTO;
import com.ioc.internship.dto.OrderDto;
import com.ioc.internship.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping(SystemConstants.API_ADMIN_ORDERS_BASE)
public class AdminOrderController {

    @Autowired
    private OrderService orderService;

    @GetMapping("/overview")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminOrderOverviewDTO> getOverviewStats() {
        return ResponseEntity.ok(orderService.getAdminOverviewStats());
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<OrderDto>> getOrders(
            @RequestParam(required = false, defaultValue = SystemConstants.DEFAULT_PAGE_ONE_STR) Integer page,
            @RequestParam(required = false, defaultValue = SystemConstants.DEFAULT_PAGE_SIZE_STR) Integer pageSize,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        return ResponseEntity.ok(orderService.getAdminOrders(page, pageSize, status, keyword, startDate, endDate));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateOrderStatus(@PathVariable("id") Long id, @RequestParam Integer status) {
        try {
            OrderDto orderDto = orderService.updateOrderStatus(id, status);
            return ResponseEntity.ok(orderDto);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> adminCancelOrder(@PathVariable("id") Long id) {
        try {
            OrderDto orderDto = orderService.adminCancelOrder(id);
            return ResponseEntity.ok(orderDto);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OrderDto> getOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.getOrderById(id));
    }
}
