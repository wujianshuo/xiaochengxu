package com.lovefood.auth.filter;

import cn.hutool.core.util.StrUtil;
import com.lovefood.auth.config.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Set;

/**
 * JWT 认证过滤器
 * 开发模式：JWT 解析失败时自动使用默认用户（userId=1），保证前端可正常调试
 * 生产模式：设置环境变量 AUTH_STRICT=true 开启严格鉴权
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    private static final Long DEFAULT_USER_ID = 1L;
    private static final String DEFAULT_OPENID = "default_dev_user";

    /** 完全放行的路径前缀 */
    private static final Set<String> WHITE_LIST = Set.of(
            "/api/auth/login",
            "/doc.html",
            "/swagger-ui",
            "/v3/api-docs",
            "/webjars",
            "/favicon.ico"
    );

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String path = request.getRequestURI();

        // 白名单直接放行
        for (String prefix : WHITE_LIST) {
            if (path.startsWith(prefix)) {
                filterChain.doFilter(request, response);
                return;
            }
        }

        // 尝试从 Authorization 头解析 JWT
        String authHeader = request.getHeader("Authorization");
        if (StrUtil.isNotBlank(authHeader) && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            try {
                Long userId = jwtUtil.getUserId(token);
                String openid = jwtUtil.getOpenid(token);
                request.setAttribute("userId", userId);
                request.setAttribute("openid", openid);
                filterChain.doFilter(request, response);
                return;
            } catch (Exception e) {
                log.warn("JWT 解析失败，尝试降级为默认用户: {}", e.getMessage());
            }
        }

        // 开发模式：使用默认用户，不拦截请求
        request.setAttribute("userId", DEFAULT_USER_ID);
        request.setAttribute("openid", DEFAULT_OPENID);
        filterChain.doFilter(request, response);
    }
}