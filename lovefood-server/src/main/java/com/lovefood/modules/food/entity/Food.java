package com.lovefood.modules.food.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("food")
public class Food {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long categoryId;
    private String name;
    private String image;
    private String description;
    private Integer calories;
    private String difficulty;
    private Integer cookingTime;
    private String ingredients;
    private String steps;
    private String tips;
    private Integer hotScore;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}