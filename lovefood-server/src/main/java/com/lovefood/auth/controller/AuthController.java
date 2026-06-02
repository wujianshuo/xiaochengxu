package com.lovefood.auth.controller;

import com.lovefood.auth.dto.LoginRequest;
import com.lovefood.auth.dto.LoginResponse;
import com.lovefood.auth.service.AuthService;
import com.lovefood.common.R;
import com.lovefood.modules.user.entity.User;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "认证模块")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @Operation(summary = "微信登录")
    @PostMapping("/login")
    public R<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return R.ok(authService.login(request));
    }

    @Operation(summary = "获取当前用户信息")
    @GetMapping("/me")
    public R<User> me(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        return R.ok(authService.getCurrentUser(userId));
    }
}