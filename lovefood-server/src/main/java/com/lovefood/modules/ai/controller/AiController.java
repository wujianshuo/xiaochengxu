package com.lovefood.modules.ai.controller;

import com.lovefood.common.R;
import com.lovefood.modules.ai.service.AiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    @Autowired
    private AiService aiService;

    @PostMapping("/recommend_food")
    public R<String> recommendFood(@RequestParam String message) {
        try {
            // 构建特定的 Prompt，引导 AI 基于情侣场景推荐菜品
            String prompt = "作为我的私人美食AI助手，我不知道今天吃什么，请给我推荐一道适合情侣吃的菜。我的当先要求是：" + message + "。请给出菜名、大概的做法以及为什么推荐这道菜（控制在150字以内）。";
            String response = aiService.chat(prompt);
            return R.ok(response);
        } catch (Exception e) {
            return R.fail("AI服务暂时有点忙，大厨正在紧急修复中~");
        }
    }
}