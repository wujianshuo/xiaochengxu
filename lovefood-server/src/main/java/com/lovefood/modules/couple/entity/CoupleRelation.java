package com.lovefood.modules.couple.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("couple_relation")
public class CoupleRelation {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long user1Id;
    private Long user2Id;
    private String status; // BOUND / UNBOUND
    private LocalDate anniversaryDate;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
