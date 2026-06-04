package com.lovefood.modules.order.controller;

import com.lovefood.common.R;
import com.lovefood.modules.order.entity.FoodOrder;
import com.lovefood.modules.order.service.FoodOrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/food_order")
public class FoodOrderController {

    @Autowired
    private FoodOrderService foodOrderService;

    @PostMapping("/create")
    public R<FoodOrder> createOrder(@RequestParam Long userId, @RequestParam Long foodId, @RequestParam String foodType, @RequestParam(required = false) String remark) {
        FoodOrder order = foodOrderService.createOrder(userId, foodId, foodType, remark);
        return R.ok(order);
    }

    @PostMapping("/accept")
    public R<Boolean> acceptOrder(@RequestParam Long orderId) {
        return R.ok(foodOrderService.acceptOrder(orderId));
    }

    @PostMapping("/reject")
    public R<Boolean> rejectOrder(@RequestParam Long orderId, @RequestParam String rejectReason) {
        return R.ok(foodOrderService.rejectOrder(orderId, rejectReason));
    }

    @PostMapping("/finish")
    public R<Boolean> finishOrder(@RequestParam Long orderId) {
        return R.ok(foodOrderService.finishOrder(orderId));
    }
    
    @PostMapping("/score")
    public R<Boolean> scoreOrder(@RequestParam Long orderId, @RequestParam Integer score) {
        return R.ok(foodOrderService.scoreOrder(orderId, score));
    }
}
