package com.lovefood.modules.couple.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.lovefood.modules.couple.entity.CoupleRelation;

public interface CoupleRelationService extends IService<CoupleRelation> {
    
    // 绑定情侣关系
    boolean bindCouple(Long user1Id, Long user2Id);
    
    // 解除情侣关系
    boolean unbindCouple(Long userId);
    
    // 获取当前用户的情侣关系
    CoupleRelation getCoupleRelation(Long userId);
}
