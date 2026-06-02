package com.lovefood.modules.notify.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.lovefood.common.R;
import com.lovefood.modules.notify.entity.NotifyLog;
import com.lovefood.modules.notify.service.NotifyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@Tag(name = "通知模块")
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotifyController {

    private final NotifyService notifyService;

    @Operation(summary = "通知列表")
    @GetMapping
    public R<Map<String, Object>> list(
            @RequestParam(defaultValue = "1") int current,
            @RequestParam(defaultValue = "20") int size,
            HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        IPage<NotifyLog> page = notifyService.page(userId, current, size);
        Map<String, Object> result = new HashMap<>();
        result.put("total", page.getTotal());
        result.put("current", page.getCurrent());
        result.put("size", page.getSize());
        result.put("pages", page.getPages());
        result.put("records", page.getRecords());
        return R.ok(result);
    }

    @Operation(summary = "未读通知数")
    @GetMapping("/unread-count")
    public R<Map<String, Object>> unreadCount(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        return R.ok(Map.of("count", notifyService.getUnreadCount(userId)));
    }

    @Operation(summary = "标记已读")
    @PutMapping("/{id}/read")
    public R<Void> markRead(@PathVariable Long id) {
        notifyService.markAsRead(id);
        return R.ok();
    }
}