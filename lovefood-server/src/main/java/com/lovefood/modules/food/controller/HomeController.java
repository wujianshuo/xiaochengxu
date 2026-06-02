package com.lovefood.modules.food.controller;

import com.lovefood.common.R;
import com.lovefood.modules.food.service.FoodService;
import com.lovefood.modules.milktea.service.MilkTeaService;
import com.lovefood.modules.order.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@Tag(name = "首页聚合")
@RestController
@RequestMapping("/api/home")
@RequiredArgsConstructor
public class HomeController {

    private final FoodService foodService;
    private final MilkTeaService milkTeaService;
    private final OrderService orderService;

    @Operation(summary = "首页聚合数据")
    @GetMapping
    public R<Map<String, Object>> home() {
        Map<String, Object> data = new HashMap<>();
        data.put("hotFoods", foodService.getHotFoods());
        data.put("hotTeas", milkTeaService.getHotTeas());
        data.put("categories", foodService.getAllCategories());
        data.put("brands", milkTeaService.getAllBrands());
        data.put("recentOrders", orderService.getRecentOrders(5));
        return R.ok(data);
    }
}
