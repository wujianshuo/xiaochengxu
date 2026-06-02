package com.lovefood.modules.food.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.lovefood.common.R;
import com.lovefood.modules.food.entity.Food;
import com.lovefood.modules.food.entity.FoodCategory;
import com.lovefood.modules.food.service.FoodService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "菜品模块")
@RestController
@RequestMapping("/api/foods")
@RequiredArgsConstructor
public class FoodController {

    private final FoodService foodService;

    @Operation(summary = "菜品列表（分页+分类+搜索）")
    @GetMapping
    public R<Map<String, Object>> list(
            @RequestParam(defaultValue = "1") int current,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String keyword) {
        IPage<Food> page = foodService.pageFoods(current, size, categoryId, keyword);
        Map<String, Object> result = new HashMap<>();
        result.put("total", page.getTotal());
        result.put("current", page.getCurrent());
        result.put("size", page.getSize());
        result.put("pages", page.getPages());
        result.put("records", page.getRecords());
        return R.ok(result);
    }

    @Operation(summary = "热门菜品")
    @GetMapping("/hot")
    public R<List<Food>> hot() {
        return R.ok(foodService.getHotFoods());
    }

    @Operation(summary = "菜品详情")
    @GetMapping("/{id}")
    public R<Food> detail(@PathVariable Long id) {
        return R.ok(foodService.getById(id));
    }

    @Operation(summary = "全部分类")
    @GetMapping("/categories")
    public R<List<FoodCategory>> categories() {
        return R.ok(foodService.getAllCategories());
    }
}