package com.lovefood.modules.food.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import cn.hutool.core.util.StrUtil;
import com.lovefood.modules.food.entity.Food;
import com.lovefood.modules.food.entity.FoodCategory;
import com.lovefood.modules.food.mapper.FoodCategoryMapper;
import com.lovefood.modules.food.mapper.FoodMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FoodService extends ServiceImpl<FoodMapper, Food> {

    private final FoodCategoryMapper categoryMapper;

    public IPage<Food> pageFoods(int current, int size, Long categoryId, String keyword) {
        Page<Food> page = new Page<>(current, size);
        LambdaQueryWrapper<Food> wrapper = new LambdaQueryWrapper<>();
        if (categoryId != null && categoryId > 0) {
            wrapper.eq(Food::getCategoryId, categoryId);
        }
        if (StrUtil.isNotBlank(keyword)) {
            wrapper.like(Food::getName, keyword);
        }
        wrapper.orderByDesc(Food::getHotScore).orderByDesc(Food::getCreatedAt);
        return page(page, wrapper);
    }

    @Cacheable(value = "food:hot", key = "'list'")
    public List<Food> getHotFoods() {
        Page<Food> page = new Page<>(1, 10);
        LambdaQueryWrapper<Food> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(Food::getHotScore);
        return page(page, wrapper).getRecords();
    }

    @Cacheable(value = "food:categories", key = "'all'")
    public List<FoodCategory> getAllCategories() {
        return categoryMapper.selectList(
                new LambdaQueryWrapper<FoodCategory>().orderByAsc(FoodCategory::getSortOrder)
        );
    }
}