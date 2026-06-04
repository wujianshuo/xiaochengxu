package com.lovefood.modules.order.service;

import cn.hutool.core.util.IdUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.lovefood.common.BusinessException;
import com.lovefood.modules.order.dto.CreateOrderRequest;
import com.lovefood.modules.order.entity.WishOrder;
import com.lovefood.modules.order.enums.OrderStatus;
import com.lovefood.modules.order.mapper.WishOrderMapper;
import com.lovefood.modules.user.entity.User;
import com.lovefood.modules.user.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService extends ServiceImpl<WishOrderMapper, WishOrder> {

    private final RabbitTemplate rabbitTemplate;
    private final UserService userService;

    @Transactional
    public WishOrder create(Long userId, CreateOrderRequest req) {
        WishOrder order = new WishOrder();
        order.setOrderNo("LF" + IdUtil.fastSimpleUUID().substring(0, 16).toUpperCase());
        order.setUserId(userId);
        order.setType(req.getType());
        order.setTitle(req.getTitle());
        order.setContent(req.getContent());
        order.setImage(req.getImage());
        order.setRemark(req.getRemark());
        order.setStatus(OrderStatus.PENDING.name());
        save(order);

        Map<String, Object> msg = new HashMap<>();
        msg.put("orderId", order.getId());
        msg.put("type", order.getType());
        msg.put("title", order.getTitle());
        msg.put("content", order.getContent());
        rabbitTemplate.convertAndSend("lovefood.topic", "ai.analyze", msg);

        Map<String, Object> notifyMsg = new HashMap<>();
        notifyMsg.put("orderId", order.getId());
        notifyMsg.put("type", "CREATED");
        notifyMsg.put("userId", userId);
        notifyMsg.put("title", "新心愿：" + order.getTitle());
        rabbitTemplate.convertAndSend("lovefood.topic", "notify.send", notifyMsg);

        order.setStatus(OrderStatus.NOTIFIED.name());
        order.setNotifiedAt(LocalDateTime.now());
        updateById(order);

        return order;
    }

    public IPage<WishOrder> pageOrders(Long userId, int current, int size, String status) {
        Page<WishOrder> page = new Page<>(current, size);
        LambdaQueryWrapper<WishOrder> wrapper = new LambdaQueryWrapper<>();
        if (userId != null) {
            wrapper.eq(WishOrder::getUserId, userId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(WishOrder::getStatus, status);
        }
        wrapper.orderByDesc(WishOrder::getCreatedAt);
        return page(page, wrapper);
    }

    public List<WishOrder> getRecentOrders(int limit) {
        Page<WishOrder> page = new Page<>(1, limit);
        LambdaQueryWrapper<WishOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(WishOrder::getCreatedAt);
        return page(page, wrapper).getRecords();
    }

    /**
     * 获取已完成的订单列表（用于统计心愿数）
     */
    public List<WishOrder> getFinishedOrders(Long userId) {
        LambdaQueryWrapper<WishOrder> wrapper = new LambdaQueryWrapper<>();
        if (userId != null) {
            wrapper.eq(WishOrder::getUserId, userId);
        }
        wrapper.eq(WishOrder::getStatus, OrderStatus.FINISHED.name());
        return list(wrapper);
    }

    @Transactional
    public WishOrder updateStatus(Long orderId, String newStatus) {
        WishOrder order = getById(orderId);
        if (order == null) {
            throw new BusinessException(40003, "Order not found");
        }

        OrderStatus from = OrderStatus.valueOf(order.getStatus());
        OrderStatus to = OrderStatus.valueOf(newStatus);

        if (!OrderStatus.canTransition(from, to)) {
            throw new BusinessException(40004,
                    String.format("Cannot transition from %s to %s", from.name(), to.name()));
        }

        order.setStatus(to.name());
        LocalDateTime now = LocalDateTime.now();
        switch (to) {
            case PROCESSING -> order.setProcessingAt(now);
            case FINISHED -> order.setFinishedAt(now);
        }
        updateById(order);

        if (to == OrderStatus.FINISHED) {
            Map<String, Object> notifyMsg = new HashMap<>();
            notifyMsg.put("orderId", order.getId());
            notifyMsg.put("type", "COMPLETED");
            notifyMsg.put("userId", order.getUserId());
            notifyMsg.put("title", "心愿已完成：" + order.getTitle());
            rabbitTemplate.convertAndSend("lovefood.topic", "notify.send", notifyMsg);
        }

        return order;
    }
}
