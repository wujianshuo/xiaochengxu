package com.lovefood.modules.ai.controller;

import com.lovefood.common.R;
import com.lovefood.modules.ai.dto.ChatRequest;
import com.lovefood.modules.ai.service.AiService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "AI模块")
@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiService aiService;

    @Operation(summary = "AI对话推荐")
    @PostMapping("/chat")
    public R<Map<String, Object>> chat(@Valid @RequestBody ChatRequest req) {
        String reply = aiService.chat(req.getMessage());
        return R.ok(Map.of("reply", reply, "model", "openai"));
    }

    @Operation(summary = "获取订单AI分析结果")
    @GetMapping("/order/{orderId}")
    public R<Map<String, Object>> getOrderAiResult(@PathVariable Long orderId) {
        return R.ok(aiService.analyzeOrder(orderId));
    }
}