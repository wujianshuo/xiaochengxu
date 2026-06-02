package com.lovefood.modules.milktea.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.lovefood.common.R;
import com.lovefood.modules.milktea.entity.MilkTea;
import com.lovefood.modules.milktea.entity.MilkTeaBrand;
import com.lovefood.modules.milktea.service.MilkTeaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "奶茶模块")
@RestController
@RequestMapping("/api/milk-teas")
@RequiredArgsConstructor
public class MilkTeaController {

    private final MilkTeaService milkTeaService;

    @Operation(summary = "奶茶列表（分页+品牌+搜索）")
    @GetMapping
    public R<Map<String, Object>> list(
            @RequestParam(defaultValue = "1") int current,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Long brandId,
            @RequestParam(required = false) String keyword) {
        IPage<MilkTea> page = milkTeaService.pageTeas(current, size, brandId, keyword);
        Map<String, Object> result = new HashMap<>();
        result.put("total", page.getTotal());
        result.put("current", page.getCurrent());
        result.put("size", page.getSize());
        result.put("pages", page.getPages());
        result.put("records", page.getRecords());
        return R.ok(result);
    }

    @Operation(summary = "热门奶茶")
    @GetMapping("/hot")
    public R<List<MilkTea>> hot() {
        return R.ok(milkTeaService.getHotTeas());
    }

    @Operation(summary = "奶茶详情")
    @GetMapping("/{id}")
    public R<MilkTea> detail(@PathVariable Long id) {
        return R.ok(milkTeaService.getById(id));
    }

    @Operation(summary = "全部品牌")
    @GetMapping("/brands")
    public R<List<MilkTeaBrand>> brands() {
        return R.ok(milkTeaService.getAllBrands());
    }
}