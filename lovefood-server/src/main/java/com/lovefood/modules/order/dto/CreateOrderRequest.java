package com.lovefood.modules.order.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateOrderRequest {
    @NotBlank(message = "Type cannot be empty")
    private String type;

    @NotBlank(message = "Title cannot be empty")
    private String title;

    private String content;
    private String image;
    private String remark;
}