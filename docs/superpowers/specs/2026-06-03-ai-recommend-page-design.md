# AI 推荐页设计文档

> 基于 LoveFood Agent 微信小程序，聚焦 AI 智能对话推荐页面升级
> 日期：2026-06-03

---

## 一、概述

### 当前状态

AI 推荐页 (pages/ai/chat/chat) 仅实现了基础文字聊天，存在以下问题：

- AI 回复为纯文本，无法展示美食/奶茶卡片
- 快捷入口仅 3 个固定文案，覆盖面窄
- 缺少场景化触发（餐时、心情、菜系）
- 头像使用 emoji 占位，无品牌感
- 推荐结果无法直接跳转详情或加入心愿单

### 目标

将 AI 推荐页升级为**智能对话推荐**形态：保持聊天交互，AI 回复中嵌入可交互的美食/奶茶卡片，配合热力标签云快速触发推荐。

---

## 二、页面结构

`
┌─────────────────────────────────┐
│  🤖 AI 推荐            🗑️  🕐 │  ← 顶栏：标题 + 清空/历史
├─────────────────────────────────┤
│                                 │
│  💕甜蜜约会  🌙晚餐  🍲火锅     │  ← 热力标签云
│    🎉庆祝    🍣日料  🌅早餐      │     (气泡排列，热门更大)
│  ☀️午餐  🌃夜宵  🎲随便  🍝西餐 │
│                                 │
├─────────────────────────────────┤
│                                 │
│  🤖 亲爱的，周末约会推荐这几家   │  ← AI 对话气泡
│     氛围超棒的餐厅～            │     (AI 文字)
│                                 │
│  ┌───────────────────────────┐  │
│  │ 🍽️  浪漫法餐              │  │  ← 内嵌 food-card
│  │      ⭐4.8  💰人均150    │  │     可点击跳转
│  └───────────────────────────┘  │
│  ┌───────────────────────────┐  │
│  │ 🍣  日式omakase           │  │
│  │      ⭐4.9  💰人均300    │  │
│  └───────────────────────────┘  │
│                                 │
├─────────────────────────────────┤
│  📎  [🎤] 输入想吃的...    [📤] │  ← 输入栏
└─────────────────────────────────┘
`

---

## 三、组件拆分

### 3.1 tag-cloud（标签云组件）

**文件：** components/tag-cloud/tag-cloud.{js,json,wxml,wxss}

**职责：**
- 渲染气泡式标签云，热门标签字号/颜色更突出
- 点击标签发送 	ap 事件，携带标签 key

**属性：**

| 属性 | 类型 | 说明 |
|------|------|------|
| tags | Array<{key, text, icon, hot}> | 标签列表 |
| columns | Number | 列数控制（默认自适应） |

**设计要点：**
- CSS flexbox wrap 布局，标签随机大小
- hot 值高的标签 ont-size 更大、颜色更暖
- 标签分为三组来源：餐时、心情、菜系，通过分组标题区分

### 3.2 chat-msg-rich（富媒体消息组件）

**文件：** components/chat-msg-rich/chat-msg-rich.{js,json,wxml,wxss}

**职责：**
- 替代当前 inline 的 .chat-msg，支持 AI 文本 + 内嵌卡片
- 渲染消息头像、文字内容、内嵌卡片列表
- 支持点赞/踩操作

**属性：**

| 属性 | 类型 | 说明 |
|------|------|------|
| message | Object | {role, content, cards, id} |
| showActions | Boolean | 是否显示点赞/踩/心愿按钮 |

**消息数据结构：**
`javascript
{
  id: 'msg_001',
  role: 'ai',
  content: '亲爱的，周末约会推荐这几家氛围超棒的餐厅～',
  cards: [
    { type: 'food', data: { id, name, image, rating, avgPrice, tags } },
    { type: 'food', data: { ... } },
  ],
  timestamp: 1685000000000
}
`

### 3.3 内嵌卡片（复用现有组件）

AI 回复中的卡片直接复用已有组件：
- ood-card — 菜品卡片（点击跳 /pages/food/detail/detail?id=xxx）
- 	ea-card — 奶茶卡片（点击跳 /pages/milktea/detail/detail?id=xxx）

在 chat-msg-rich 中通过条件渲染引入。

---

## 四、数据流

### 4.1 发送消息流程

`
用户输入/点击标签
       ↓
  addUserMessage(text)
       ↓
  POST /api/ai/chat { message, context? }
       ↓
  收到 AI 回复 { reply, cards: [...] }
       ↓
  addAIMessage(reply, cards)
       ↓
  渲染 chat-msg-rich（文本 + 卡片列表）
`

### 4.2 AI 回复接口扩展

请求不变：
`json
{ "message": "周末约会吃什么" }
`

响应扩展（相对于现有 { reply }）：
`json
{
  "reply": "亲爱的，周末约会推荐这几家氛围超棒的餐厅～",
  "cards": [
    { "type": "food", "data": { "id": 1, "name": "浪漫法餐", ... } },
    { "type": "food", "data": { "id": 2, "name": "日式omakase", ... } }
  ]
}
`

> cards 字段兼容：若无则为空数组，前端按纯文本渲染，保持向后兼容。

---

## 五、图标清单

所有图标存储于 lovefood-miniapp/images/ 目录，PNG 格式，建议 64×64 px。

### 5.1 功能图标（12 个）

| 文件名 | 用途 |
|--------|------|
| icon-ai-avatar.png | AI 消息头像 |
| icon-user-avatar.png | 用户消息头像 |
| icon-clear.png | 清空聊天 |
| icon-history.png | 聊天历史 |
| icon-send.png | 发送按钮 |
| icon-voice.png | 语音输入（预留） |
| icon-image.png | 图片输入（预留） |
| icon-like.png | 点赞 |
| icon-dislike.png | 踩 |
| icon-wishlist.png | 加入心愿单 |
| icon-share.png | 分享推荐 |
| icon-refresh.png | 重新生成 |

### 5.2 标签云图标（14 个）

| 文件名 | 对应标签 |
|--------|----------|
| icon-tag-breakfast.png | 早餐 |
| icon-tag-lunch.png | 午餐 |
| icon-tag-teatime.png | 下午茶 |
| icon-tag-dinner.png | 晚餐 |
| icon-tag-midnight.png | 夜宵 |
| icon-tag-sweet.png | 甜蜜约会 |
| icon-tag-tired.png | 今天好累 |
| icon-tag-celebrate.png | 想庆祝 |
| icon-tag-random.png | 随便吃点 |
| icon-tag-chinese.png | 中餐 |
| icon-tag-western.png | 西餐 |
| icon-tag-japanese.png | 日料 |
| icon-tag-hotpot.png | 火锅 |
| icon-tag-bbq.png | 烧烤 |

### 5.3 卡片属性图标（5 个）

| 文件名 | 用途 |
|--------|------|
| icon-star.png | 评分 |
| icon-price.png | 人均价格 |
| icon-spicy.png | 辣度 |
| icon-location.png | 距离/位置 |
| icon-time.png | 预计时间 |

---

## 六、文件变更清单

### 新建文件

| 文件 | 说明 |
|------|------|
| components/tag-cloud/tag-cloud.js | 标签云组件逻辑 |
| components/tag-cloud/tag-cloud.json | 标签云组件配置 |
| components/tag-cloud/tag-cloud.wxml | 标签云组件模板 |
| components/tag-cloud/tag-cloud.wxss | 标签云组件样式 |
| components/chat-msg-rich/chat-msg-rich.js | 富媒体消息组件逻辑 |
| components/chat-msg-rich/chat-msg-rich.json | 富媒体消息组件配置 |
| components/chat-msg-rich/chat-msg-rich.wxml | 富媒体消息组件模板 |
| components/chat-msg-rich/chat-msg-rich.wxss | 富媒体消息组件样式 |

### 修改文件

| 文件 | 变更内容 |
|------|----------|
| pages/ai/chat/chat.js | 消息结构升级（支持 cards）、标签点击处理、点赞/踩/心愿逻辑 |
| pages/ai/chat/chat.wxml | 标签云替换 quick-asks、消息列表改用 chat-msg-rich、工具栏扩展 |
| pages/ai/chat/chat.wxss | 新增标签云、工具栏、消息操作样式 |
| pages/ai/chat/chat.json | 注册 tag-cloud、chat-msg-rich 组件 |
| pp.json | 全局注册新组件 |

### 图标文件

约 31 个 PNG 文件放入 lovefood-miniapp/images/（见 5.1-5.3 清单）。

---

## 七、兼容性说明

- cards 字段为空数组时按纯文本渲染，保持与旧版 API 兼容
- 新组件不影响其他页面（home、food、tea 等）
- 标签云为空时不渲染，回退到当前 quick-asks 样式

---

## 八、非功能约束

| 指标 | 目标 |
|------|------|
| 组件渲染性能 | 10 条消息 + 20 张卡片 < 500ms |
| 包体积增量 | < 50KB（不含图标） |
| 图标总大小 | < 100KB（PNG 压缩后） |
