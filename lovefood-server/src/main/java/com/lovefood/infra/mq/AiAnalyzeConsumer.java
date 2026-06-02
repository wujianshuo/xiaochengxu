package com.lovefood.infra.mq;

import com.lovefood.modules.ai.service.AiService;
import com.lovefood.modules.notify.entity.NotifyLog;
import com.lovefood.modules.notify.service.NotifyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class AiAnalyzeConsumer {

    private final AiService aiService;
    private final NotifyService notifyService;

    @RabbitListener(queues = "q.ai.analyze")
    public void handle(Map<String, Object> message) {
        Long orderId = Long.valueOf(message.get("orderId").toString());
        log.info("AI analysis triggered for order: {}", orderId);
        try {
            aiService.analyzeOrder(orderId);
        } catch (Exception e) {
            log.error("AI analysis failed for order: {}", orderId, e);
        }
    }
}