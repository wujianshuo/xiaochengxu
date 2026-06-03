# LoveFood 首页社交动态风改版设计

> 日期：2026-06-03
> 基于：2026-06-02-lovefood-mvp-design.md + 头脑风暴结论

---

## 一、设计目标

将首页从基础展示型改为**社交动态风**，强化情侣互动元素，让首页成为情侣之间的"情感纽带"而不仅是内容列表。

## 二、页面布局（从上到下）

### 1. 搜索栏
- 搜索框保留，替换 🔍 emoji 为 icon-search.png
- 占位文字："搜索想吃的美食..."
- 点击跳转搜索页（暂跳菜品列表）

### 2. 情侣状态卡片
- 左右两个卡通头像：icon-boy-avatar.png + icon-girl-avatar.png
- 中间连接元素：icon-heart.png（粉色爱心）
- 状态文案："已实现 X 个心愿 · 在一起 X 天"
- 背景：渐变粉色/浅粉
- 数据来源：/api/home → coupleInfo 字段

### 3. 快捷心愿入口（4 宫格）
- 2×2 宫格布局，每个入口有图标 + 标签
- 吃饭 → icon-wish-meal.png → 跳转 /pages/wish/create/create?type=meal
- 奶茶 → icon-wish-tea.png → 跳转 /pages/wish/create/create?type=milktea
- 零食 → icon-wish-snack.png → 跳转 /pages/wish/create/create?type=snack
- 礼物 → icon-wish-gift.png → 跳转 /pages/wish/create/create?type=gift
- 右侧箭头 icon-arrow-right.png 提示可点击

### 4. AI 今日推荐
- AI 机器人头像 icon-ai-avatar.png + 对话气泡 "💡 今天为你推荐..."
- 展示 2-3 张推荐卡片（复用 food-card / tea-card 组件）
- 底部 "和 AI 聊聊 →" 入口，跳转 /pages/ai/chat/chat
- 数据来源：/api/home → iRecommendations 字段

### 5. 最近动态（时间线）
- 显示最近 2-3 条心愿进度变化，按时间倒序
- 每条动态：时间线圆点 + 文案 + 相对时间
  - ✅ 绿色圆点 icon-dot-green.png → 已完成
  - 🟠 橙色圆点 icon-dot-orange.png → 进行中
  - ⚫ 灰色圆点 icon-dot-gray.png → 待处理
- 数据来源：/api/home → ecentActivities 字段

## 三、需要新增的本地图标

| 序号 | 文件名 | 用途 | 尺寸(px) | 
|------|--------|------|----------|
| 1 | icon-search.png | 搜索栏图标 | 40×40 |
| 2 | icon-boy-avatar.png | 情侣卡片-男友头像 | 120×120 |
| 3 | icon-girl-avatar.png | 情侣卡片-女友头像 | 120×120 |
| 4 | icon-heart.png | 情侣卡片-爱心连接 | 60×60 |
| 5 | icon-wish-meal.png | 快捷入口-吃饭 | 80×80 |
| 6 | icon-wish-tea.png | 快捷入口-奶茶 | 80×80 |
| 7 | icon-wish-snack.png | 快捷入口-零食 | 80×80 |
| 8 | icon-wish-gift.png | 快捷入口-礼物 | 80×80 |
| 9 | icon-ai-avatar.png | AI 推荐-机器人头像 | 80×80 |
| 10 | icon-arrow-right.png | 通用右箭头 | 32×32 |
| 11 | icon-dot-green.png | 时间线-已完成 | 16×16 |
| 12 | icon-dot-orange.png | 时间线-进行中 | 16×16 |
| 13 | icon-dot-gray.png | 时间线-待处理 | 16×16 |

所有图标放于 lovefood-miniapp/images/ 目录，PNG 透明背景。

## 四、后端接口扩展

GET /api/home 返回结构新增：

`json
{
  "coupleInfo": {
    "boyAvatar": "string",
    "girlAvatar": "string",
    "wishCount": 0,
    "daysTogether": 0
  },
  "quickEntries": [...],
  "aiRecommendations": [...],
  "recentActivities": [
    {
      "id": 1,
      "type": "COMPLETED|IN_PROGRESS|PENDING",
      "text": "麻辣烫已完成",
      "time": "2分钟前",
      "orderId": 123
    }
  ],
  "hotFoods": [...],
  "hotTeas": [...]
}
`

## 五、涉及修改的文件

| 文件 | 改动 |
|------|------|
| pages/home/home.wxml | 全新布局结构 |
| pages/home/home.wxss | 全新样式 |
| pages/home/home.js | 新增数据字段、事件处理 |
| pages/home/home.json | 无变化 |
| images/ | 新增 13 个图标文件 |
