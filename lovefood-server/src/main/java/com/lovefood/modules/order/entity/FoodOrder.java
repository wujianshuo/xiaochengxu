package com.lovefood.modules.order.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("food_order")
public class FoodOrder {
    @TableId(type = IdType.AUTO)
    private Long id;

    private String orderNo;
    private Long userId;
    private Long foodId;
    private String foodType; // FOOD/MILK_TEA
    private String remark;
    private String status; // PENDING待接单/ACCEPTED制作中/FINISHED已出餐/REJECTED已拒绝
    private String rejectReason;
    private Integer score;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
