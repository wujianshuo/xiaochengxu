package com.lovefood.modules.milktea.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("milk_tea_brand")
public class MilkTeaBrand {
    @TableId(type = IdType.AUTO)
    private Long id;

    private String name;
    private String logo;
    private Integer sortOrder;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableLogic
    private Integer deleted;
}