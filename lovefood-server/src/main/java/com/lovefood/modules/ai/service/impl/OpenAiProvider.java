package com.lovefood.modules.ai.service.impl;

import cn.hutool.json.JSONArray;
import cn.hutool.json.JSONObject;
import cn.hutool.json.JSONUtil;
import com.lovefood.modules.ai.provider.AiProvider;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Slf4j
@Component
public class OpenAiProvider implements AiProvider {

    private final OkHttpClient client;
    private final String apiKey;
    private final String baseUrl;
    private final String model;

    public OpenAiProvider(@Value("${ai.openai.api-key}") String apiKey,
                          @Value("${ai.openai.base-url}") String baseUrl,
                          @Value("${ai.openai.model}") String model) {
        this.apiKey = apiKey;
        this.baseUrl = baseUrl;
        this.model = model;
        this.client = new OkHttpClient.Builder()
                .connectTimeout(30, TimeUnit.SECONDS)
                .readTimeout(60, TimeUnit.SECONDS)
                .writeTimeout(30, TimeUnit.SECONDS)
                .build();
    }

    @Override
    public String getModel() {
        return model;
    }

    @Override
    public String chat(String prompt) {
        try {
            Map<String, Object> body = new HashMap<>();
            body.put("model", model);
            body.put("messages", List.of(
                    Map.of("role", "system", "content", "你是 LoveFood 恋爱点餐助手，用温暖俏皮的语气帮情侣推荐美食。回复简洁，200字以内。"),
                    Map.of("role", "user", "content", prompt)
            ));
            body.put("max_tokens", 500);
            body.put("temperature", 0.8);

            Request request = new Request.Builder()
                    .url(baseUrl + "/chat/completions")
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .post(RequestBody.create(JSONUtil.toJsonStr(body), MediaType.parse("application/json")))
                    .build();

            try (Response response = client.newCall(request).execute()) {
                if (!response.isSuccessful()) {
                    log.error("OpenAI API error: {}", response.code());
                    return "AI 暂时走神了，稍后再试试吧~";
                }
                String respBody = response.body().string();
                JSONObject json = JSONUtil.parseObj(respBody);
                JSONArray choices = json.getJSONArray("choices");
                if (choices != null && !choices.isEmpty()) {
                    return choices.getJSONObject(0).getJSONObject("message").getStr("content");
                }
                return "想给你最好的推荐，让我再想想~";
            }
        } catch (IOException e) {
            log.error("OpenAI call failed", e);
            return "网络信号不太好，我们再试一次吧~";
        }
    }

    @Override
    public Map<String, Object> analyzeOrder(String type, String title, String content) {
        String prompt = String.format(
                "用户想要【%s】，类型是【%s】。描述：%s。请给出详细的推荐方案，包括：" +
                "1. 推荐理由 2. 具体购买/制作建议 3. 预算范围 4. 甜蜜小贴士",
                title, type, content != null ? content : "无");

        String response = chat(prompt);

        Map<String, Object> result = new HashMap<>();
        result.put("model", getModel());
        result.put("suggestions", response);
        result.put("success", true);
        return result;
    }
}