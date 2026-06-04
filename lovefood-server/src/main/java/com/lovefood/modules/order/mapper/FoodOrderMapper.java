package com.lovefood.modules.order.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.lovefood.modules.order.entity.FoodOrder;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface FoodOrderMapper extends BaseMapper<FoodOrder> {
}
