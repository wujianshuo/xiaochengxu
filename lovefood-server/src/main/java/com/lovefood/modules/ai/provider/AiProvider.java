package com.lovefood.modules.ai.provider;

import java.util.Map;

public interface AiProvider {
    String getModel();
    String chat(String prompt);
    Map<String, Object> analyzeOrder(String type, String title, String content);
}