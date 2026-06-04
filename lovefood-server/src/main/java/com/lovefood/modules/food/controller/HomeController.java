package com.lovefood.modules.food.controller;

import com.lovefood.common.R;
import com.lovefood.modules.food.service.FoodService;
import com.lovefood.modules.milktea.service.MilkTeaService;
import com.lovefood.modules.order.entity.WishOrder;
import com.lovefood.modules.order.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 首页聚合接口 — 一次请求返回所有首页数据
 */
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
    public R<Map<String, Object>> home(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");

        Map<String, Object> data = new HashMap<>();

        // ① 情侣信息卡片
        List<WishOrder> allFinished = orderService.getFinishedOrders(userId);
        Map<String, Object> coupleInfo = new HashMap<>();
        coupleInfo.put("wishCount", allFinished.size());
        coupleInfo.put("daysTogether", ChronoUnit.DAYS.between(LocalDate.of(2026, 1, 1), LocalDate.now()));
        data.put("coupleInfo", coupleInfo);

        // ② 热门菜品
        data.put("hotFoods", foodService.getHotFoods());

        // ③ 热门奶茶
        data.put("hotTeas", milkTeaService.getHotTeas());

        // ④ AI 推荐（暂用热门菜品前 3 个兜底）
        data.put("aiRecommendations", foodService.getHotFoods().stream().limit(3).collect(Collectors.toList()));

        // ⑤ 最近动态 — 将最近订单转换为前端期望的 activity 格式
        List<WishOrder> recentOrders = orderService.getRecentOrders(5);
        List<Map<String, Object>> activities = new ArrayList<>();
        for (WishOrder order : recentOrders) {
            Map<String, Object> act = new HashMap<>();
            act.put("id", order.getId());
            act.put("orderId", order.getId());
            act.put("text", order.getTitle());
            act.put("time", order.getCreatedAt() != null
                    ? order.getCreatedAt().toString().substring(0, 16).replace("T", " ")
                    : "");
            String status = order.getStatus();
            if ("FINISHED".equals(status)) {
                act.put("type", "COMPLETED");
            } else if ("PROCESSING".equals(status)) {
                act.put("type", "IN_PROGRESS");
            } else {
                act.put("type", "PENDING");
            }
            activities.add(act);
        }
        data.put("recentActivities", activities);

        // ⑥ 分类和品牌（备用）
        data.put("categories", foodService.getAllCategories());
        data.put("brands", milkTeaService.getAllBrands());

        return R.ok(data);
    }
}
