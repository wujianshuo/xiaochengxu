package com.lovefood.modules.milktea.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import cn.hutool.core.util.StrUtil;
import com.lovefood.modules.milktea.entity.MilkTea;
import com.lovefood.modules.milktea.entity.MilkTeaBrand;
import com.lovefood.modules.milktea.mapper.MilkTeaBrandMapper;
import com.lovefood.modules.milktea.mapper.MilkTeaMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MilkTeaService extends ServiceImpl<MilkTeaMapper, MilkTea> {

    private final MilkTeaBrandMapper brandMapper;

    public IPage<MilkTea> pageTeas(int current, int size, Long brandId, String keyword) {
        Page<MilkTea> page = new Page<>(current, size);
        LambdaQueryWrapper<MilkTea> wrapper = new LambdaQueryWrapper<>();
        if (brandId != null && brandId > 0) {
            wrapper.eq(MilkTea::getBrandId, brandId);
        }
        if (StrUtil.isNotBlank(keyword)) {
            wrapper.like(MilkTea::getName, keyword);
        }
        wrapper.orderByDesc(MilkTea::getHotScore).orderByDesc(MilkTea::getCreatedAt);
        return page(page, wrapper);
    }

    @Cacheable(value = "milktea:hot", key = "'list'")
    public List<MilkTea> getHotTeas() {
        Page<MilkTea> page = new Page<>(1, 10);
        LambdaQueryWrapper<MilkTea> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(MilkTea::getHotScore);
        return page(page, wrapper).getRecords();
    }

    @Cacheable(value = "milktea:brands", key = "'all'")
    public List<MilkTeaBrand> getAllBrands() {
        return brandMapper.selectList(
                new LambdaQueryWrapper<MilkTeaBrand>().orderByAsc(MilkTeaBrand::getSortOrder)
        );
    }
}