package com.lovefood.auth.service;

import cn.hutool.core.util.RandomUtil;
import cn.hutool.core.util.StrUtil;
import cn.hutool.http.HttpUtil;
import cn.hutool.json.JSONObject;
import cn.hutool.json.JSONUtil;
import com.lovefood.auth.config.JwtUtil;
import com.lovefood.auth.dto.LoginRequest;
import com.lovefood.auth.dto.LoginResponse;
import com.lovefood.common.BusinessException;
import com.lovefood.modules.user.entity.User;
import com.lovefood.modules.user.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserService userService;
    private final JwtUtil jwtUtil;

    @Value("${wechat.appid}")
    private String appid;

    @Value("${wechat.secret}")
    private String secret;

    public LoginResponse login(LoginRequest request) {
        String openid;
        // In development, allow mock login with openid=code
        if (StrUtil.isEmpty(appid) || "wx0000000000000000".equals(appid)) {
            openid = request.getCode();
            log.info("Dev mode: using code as openid: {}", openid);
        } else {
            openid = getOpenidFromWechat(request.getCode());
        }

        User user = userService.getByOpenid(openid);
        if (user == null) {
            user = new User();
            user.setOpenid(openid);
            user.setNickname(StrUtil.isNotBlank(request.getNickname())
                    ? request.getNickname() : "用户" + RandomUtil.randomNumbers(4));
            user.setAvatar(request.getAvatar());
            user.setGender(request.getGender());
            user.setRole(StrUtil.isNotBlank(request.getRole())
                    ? request.getRole() : "GIRLFRIEND");
            userService.save(user);
        } else {
            if (StrUtil.isNotBlank(request.getNickname())) {
                user.setNickname(request.getNickname());
            }
            if (StrUtil.isNotBlank(request.getAvatar())) {
                user.setAvatar(request.getAvatar());
            }
            if (StrUtil.isNotBlank(request.getRole())) {
                user.setRole(request.getRole());
            }
            userService.updateById(user);
        }

        String token = jwtUtil.generateToken(user.getId(), user.getOpenid());

        return LoginResponse.builder()
                .token(token)
                .userId(user.getId())
                .nickname(user.getNickname())
                .avatar(user.getAvatar())
                .role(user.getRole())
                .build();
    }

    public User getCurrentUser(Long userId) {
        User user = userService.getById(userId);
        if (user == null) {
            throw new BusinessException(404, "User not found");
        }
        return user;
    }

    private String getOpenidFromWechat(String code) {
        String url = StrUtil.format(
                "https://api.weixin.qq.com/sns/jscode2session?appid={}&secret={}&js_code={}&grant_type=authorization_code",
                appid, secret, code);
        String response = HttpUtil.get(url);
        JSONObject json = JSONUtil.parseObj(response);

        if (json.containsKey("errcode") && json.getInt("errcode") != 0) {
            log.error("Wechat login error: {}", response);
            throw new BusinessException("Wechat login failed");
        }
        return json.getStr("openid");
    }
}