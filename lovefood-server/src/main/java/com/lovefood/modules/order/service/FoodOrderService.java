package com.lovefood.modules.order.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.lovefood.modules.order.entity.FoodOrder;

public interface FoodOrderService extends IService<FoodOrder> {
    
    // 发起点餐
    FoodOrder createOrder(Long userId, Long foodId, String foodType, String remark);
    
    // 接单
    boolean acceptOrder(Long orderId);
    
    // 拒单
    boolean rejectOrder(Long orderId, String rejectReason);
    
    // 出餐/完成
    boolean finishOrder(Long orderId);
    
    // 女方签收打分
    boolean scoreOrder(Long orderId, Integer score);
}
