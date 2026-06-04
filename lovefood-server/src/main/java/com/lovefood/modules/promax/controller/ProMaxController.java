package com.lovefood.modules.promax.controller;

import com.lovefood.common.R;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * “奇点爆发/疯狂十连抽” 脑洞功能大杂烩接口
 * 这里汇集了所有的增值高能互动API
 */
@RestController
@RequestMapping("/api/promax")
public class ProMaxController {

    // ================= 1. 虚拟冰箱贴 =================
    @PostMapping("/fridge_magnet/leave_message")
    public R<Boolean> leaveFridgeMessage(@RequestParam Long coupleId, @RequestParam Long creatorId, @RequestParam String content) {
        // TODO: 插入 fridge_magnet 表，并通过 WebSocket/微信订阅消息推送给另一半
        return R.ok(true);
    }

    // ================= 2. 恋爱足迹地图 =================
    @PostMapping("/love_map/check_in")
    public R<Boolean> mapCheckIn(@RequestParam Long coupleId, @RequestParam String title, @RequestParam Double lng, @RequestParam Double lat) {
        // TODO: 记录 love_map_marker 打卡数据，计算点亮城市的百分比
        return R.ok(true);
    }

    // ================= 3. 时光邮局 =================
    @PostMapping("/time_capsule/send")
    public R<Boolean> sendTimeCapsule(@RequestParam Long coupleId, @RequestParam String content, @RequestParam String unlockDate) {
        // TODO: 写入 time_capsule，并注册一个定时任务(XXL-Job或DelayQueue)在未来某天触发
        return R.ok(true);
    }

    // ================= 4. 每日灵魂拷问 =================
    @GetMapping("/quiz/today")
    public R<Map<String, String>> getTodayQuiz(@RequestParam Long coupleId) {
        // TODO: 从题库随机抽取一题存入 couple_quiz，如果双方都答了则返回双方答案，否则只返回题目
        return R.ok(Map.of("question", "如果明天是世界末日，你最想和我做什么？", "status", "WAITING_FOR_PARTNER"));
    }

    // ================= 5. 赛博宠物 =================
    @PostMapping("/pet/feed")
    public R<String> feedPet(@RequestParam Long coupleId, @RequestParam Integer expAdded) {
        // TODO: 更新 virtual_pet 表的经验值，检查是否升级
        return R.ok("投喂成功！你们的电子猫咪开心得打了个滚~");
    }

    // ================= 6. 专属身材密码与医疗档案 =================
    @GetMapping("/partner/profile")
    public R<Map<String, Object>> getPartnerProfile(@RequestParam Long partnerId) {
        // TODO: 查询 partner_profile 表，返回戒指尺码、过敏史等
        return R.ok(Map.of("ringSize", "12号", "allergies", "芒果过敏"));
    }

    // ================= 7. 跨越屏幕的戳一戳 =================
    @PostMapping("/interact/poke")
    public R<Boolean> sendPoke(@RequestParam Long targetUserId) {
        // TODO: 发送实时指令（WebSocket/极光推送），使目标用户手机震动并满屏飘爱心
        return R.ok(true);
    }

    // ================= 8. AI 智能检讨书 =================
    @PostMapping("/ai/apology")
    public R<String> generateApology(@RequestParam String reason) {
        // TODO: 调大模型生成 1000 字检讨书
        String mockAiResponse = "亲爱的老婆，关于【" + reason + "】这件事，我进行了深刻的反思。古人云……(此处省略1000字)";
        return R.ok(mockAiResponse);
    }
}
