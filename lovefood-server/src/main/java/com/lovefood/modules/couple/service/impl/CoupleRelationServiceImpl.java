package com.lovefood.modules.couple.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.lovefood.modules.couple.entity.CoupleRelation;
import com.lovefood.modules.couple.mapper.CoupleRelationMapper;
import com.lovefood.modules.couple.service.CoupleRelationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CoupleRelationServiceImpl extends ServiceImpl<CoupleRelationMapper, CoupleRelation> implements CoupleRelationService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean bindCouple(Long user1Id, Long user2Id) {
        // 先检查是否已经有绑定关系
        if (getCoupleRelation(user1Id) != null || getCoupleRelation(user2Id) != null) {
            throw new RuntimeException("一方已经处于绑定状态");
        }
        
        CoupleRelation relation = new CoupleRelation();
        relation.setUser1Id(user1Id);
        relation.setUser2Id(user2Id);
        relation.setStatus("BOUND");
        return this.save(relation);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean unbindCouple(Long userId) {
        CoupleRelation relation = getCoupleRelation(userId);
        if (relation != null) {
            relation.setStatus("UNBOUND");
            return this.updateById(relation);
        }
        return false;
    }

    @Override
    public CoupleRelation getCoupleRelation(Long userId) {
        LambdaQueryWrapper<CoupleRelation> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(CoupleRelation::getStatus, "BOUND")
                .and(wrapper -> wrapper.eq(CoupleRelation::getUser1Id, userId).or().eq(CoupleRelation::getUser2Id, userId));
        return this.getOne(queryWrapper, false);
    }
}
