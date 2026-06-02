package com.lovefood.modules.order.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.lovefood.common.R;
import com.lovefood.modules.order.dto.CreateOrderRequest;
import com.lovefood.modules.order.dto.UpdateStatusRequest;
import com.lovefood.modules.order.entity.WishOrder;
import com.lovefood.modules.order.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@Tag(name = "心愿订单模块")
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @Operation(summary = "创建心愿")
    @PostMapping
    public R<WishOrder> create(@Valid @RequestBody CreateOrderRequest req, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        return R.ok(orderService.create(userId, req));
    }

    @Operation(summary = "订单列表")
    @GetMapping
    public R<Map<String, Object>> list(
            @RequestParam(required = false) Long userId,
            @RequestParam(defaultValue = "1") int current,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status,
            HttpServletRequest request) {
        if (userId == null) {
            userId = (Long) request.getAttribute("userId");
        }
        IPage<WishOrder> page = orderService.pageOrders(userId, current, size, status);
        Map<String, Object> result = new HashMap<>();
        result.put("total", page.getTotal());
        result.put("current", page.getCurrent());
        result.put("size", page.getSize());
        result.put("pages", page.getPages());
        result.put("records", page.getRecords());
        return R.ok(result);
    }

    @Operation(summary = "订单详情")
    @GetMapping("/{id}")
    public R<WishOrder> detail(@PathVariable Long id) {
        return R.ok(orderService.getById(id));
    }

    @Operation(summary = "更新订单状态")
    @PutMapping("/{id}/status")
    public R<WishOrder> updateStatus(@PathVariable Long id, @Valid @RequestBody UpdateStatusRequest req) {
        return R.ok(orderService.updateStatus(id, req.getStatus()));
    }
}