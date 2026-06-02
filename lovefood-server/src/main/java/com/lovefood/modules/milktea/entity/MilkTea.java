package com.lovefood.modules.milktea.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("milk_tea")
public class MilkTea {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long brandId;
    private String name;
    private String image;
    private String description;
    private String sweetness;
    private String iceLevel;
    private BigDecimal price;
    private Integer hotScore;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}