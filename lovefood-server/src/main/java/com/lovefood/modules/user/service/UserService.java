package com.lovefood.modules.user.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.lovefood.modules.user.entity.User;

public interface UserService extends IService<User> {
    User getByOpenid(String openid);
}