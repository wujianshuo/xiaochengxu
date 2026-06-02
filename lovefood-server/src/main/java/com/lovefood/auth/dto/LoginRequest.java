package com.lovefood.auth.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {
    @NotBlank(message = "Code cannot be empty")
    private String code;

    private String nickname;
    private String avatar;
    private Integer gender;
    private String role;
}