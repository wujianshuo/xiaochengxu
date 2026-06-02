package com.lovefood.infra.mq;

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
public class NotifySendConsumer {

    private final NotifyService notifyService;

    @RabbitListener(queues = "q.notify.send")
    public void handle(Map<String, Object> message) {
        Long orderId = Long.valueOf(message.get("orderId").toString());
        Long userId = Long.valueOf(message.get("userId").toString());
        String type = (String) message.get("type");
        String title = (String) message.get("title");

        log.info("Sending notification for order: {}, type: {}", orderId, type);

        NotifyLog notify = new NotifyLog();
        notify.setOrderId(orderId);
        notify.setReceiverId(userId);
        notify.setType(type);
        notify.setTitle(title);
        notify.setContent(title);
        notify.setIsRead(0);
        notifyService.save(notify);
    }
}