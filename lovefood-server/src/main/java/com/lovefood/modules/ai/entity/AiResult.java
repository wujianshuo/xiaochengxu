package com.lovefood.modules.ai.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("ai_result")
public class AiResult {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long orderId;
    private String model;
    private String suggestions;
    private String rawResponse;
    private Integer success;
    private String errorMsg;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}