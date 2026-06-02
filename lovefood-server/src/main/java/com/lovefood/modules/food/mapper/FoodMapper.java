package com.lovefood.modules.food.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.lovefood.modules.food.entity.Food;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface FoodMapper extends BaseMapper<Food> {
}