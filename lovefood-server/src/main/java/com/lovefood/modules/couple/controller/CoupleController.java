package com.lovefood.modules.couple.controller;

import com.lovefood.common.R;
import com.lovefood.modules.couple.entity.CoupleRelation;
import com.lovefood.modules.couple.service.CoupleRelationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/couple")
public class CoupleController {

    @Autowired
    private CoupleRelationService coupleRelationService;

    @PostMapping("/bind")
    public R<Boolean> bindCouple(@RequestParam Long currentUserId, @RequestParam Long targetUserId) {
        try {
            boolean result = coupleRelationService.bindCouple(currentUserId, targetUserId);
            return R.ok(result);
        } catch (Exception e) {
            return R.fail(e.getMessage());
        }
    }

    @PostMapping("/unbind")
    public R<Boolean> unbindCouple(@RequestParam Long currentUserId) {
        boolean result = coupleRelationService.unbindCouple(currentUserId);
        return R.ok(result);
    }

    @GetMapping("/info")
    public R<CoupleRelation> getCoupleInfo(@RequestParam Long currentUserId) {
        CoupleRelation relation = coupleRelationService.getCoupleRelation(currentUserId);
        return R.ok(relation);
    }
}
