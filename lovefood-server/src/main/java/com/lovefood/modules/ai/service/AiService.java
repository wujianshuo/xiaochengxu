package com.lovefood.modules.ai.service;

import com.lovefood.modules.ai.entity.AiResult;
import com.lovefood.modules.ai.mapper.AiResultMapper;
import com.lovefood.modules.ai.provider.AiProvider;
import com.lovefood.modules.order.entity.WishOrder;
import com.lovefood.modules.order.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiService {

    private final AiProvider aiProvider;
    private final AiResultMapper aiResultMapper;
    private final OrderService orderService;

    public String chat(String message) {
        return aiProvider.chat(message);
    }

    public Map<String, Object> analyzeOrder(Long orderId) {
        WishOrder order = orderService.getById(orderId);
        if (order == null) {
            return Map.of("success", false, "error", "Order not found");
        }

        try {
            Map<String, Object> analysis = aiProvider.analyzeOrder(
                    order.getType(), order.getTitle(), order.getContent());

            AiResult result = new AiResult();
            result.setOrderId(orderId);
            result.setModel(aiProvider.getModel());
            result.setSuggestions(analysis.get("suggestions").toString());
            result.setRawResponse(analysis.get("suggestions").toString());
            result.setSuccess(1);
            aiResultMapper.insert(result);

            return analysis;
        } catch (Exception e) {
            log.error("AI analysis failed for order {}", orderId, e);
            AiResult result = new AiResult();
            result.setOrderId(orderId);
            result.setModel(aiProvider.getModel());
            result.setSuccess(0);
            result.setErrorMsg(e.getMessage());
            aiResultMapper.insert(result);

            return Map.of("success", false, "error", e.getMessage());
        }
    }
}