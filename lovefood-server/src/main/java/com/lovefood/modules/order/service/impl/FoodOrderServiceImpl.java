package com.lovefood.modules.order.service.impl;

import cn.hutool.core.util.IdUtil;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.lovefood.modules.order.entity.FoodOrder;
import com.lovefood.modules.order.mapper.FoodOrderMapper;
import com.lovefood.modules.order.service.FoodOrderService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FoodOrderServiceImpl extends ServiceImpl<FoodOrderMapper, FoodOrder> implements FoodOrderService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public FoodOrder createOrder(Long userId, Long foodId, String foodType, String remark) {
        FoodOrder order = new FoodOrder();
        order.setOrderNo("FD" + IdUtil.fastSimpleUUID().substring(0, 16).toUpperCase());
        order.setUserId(userId);
        order.setFoodId(foodId);
        order.setFoodType(foodType);
        order.setRemark(remark);
        order.setStatus("PENDING");
        this.save(order);
        // 此处可添加发送消息提醒男方的逻辑
        return order;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean acceptOrder(Long orderId) {
        FoodOrder order = this.getById(orderId);
        if (order != null && "PENDING".equals(order.getStatus())) {
            order.setStatus("ACCEPTED");
            return this.updateById(order);
        }
        return false;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean rejectOrder(Long orderId, String rejectReason) {
        FoodOrder order = this.getById(orderId);
        if (order != null && "PENDING".equals(order.getStatus())) {
            order.setStatus("REJECTED");
            order.setRejectReason(rejectReason);
            return this.updateById(order);
        }
        return false;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean finishOrder(Long orderId) {
        FoodOrder order = this.getById(orderId);
        if (order != null && "ACCEPTED".equals(order.getStatus())) {
            order.setStatus("FINISHED");
            // 这里可以给男方加积分
            return this.updateById(order);
        }
        return false;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean scoreOrder(Long orderId, Integer score) {
        FoodOrder order = this.getById(orderId);
        if (order != null && "FINISHED".equals(order.getStatus())) {
            order.setScore(score);
            return this.updateById(order);
        }
        return false;
    }
}
