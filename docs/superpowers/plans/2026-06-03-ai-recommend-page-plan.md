# AI 推荐页升级实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (- [ ]) syntax for tracking.

**Goal:** 将 AI 推荐页从纯文本聊天升级为智能对话推荐——标签云快捷触发 + AI 回复内嵌美食/奶茶卡片 + 交互操作（点赞/踩/心愿单）。

**Architecture:** 新建 	ag-cloud 和 chat-msg-rich 两个组件，重构 pages/ai/chat/chat 页面。标签云通过 indtap 触发自动发送；AI 回复通过 chat-msg-rich 组件渲染文本 + 内嵌 ood-card/	ea-card。

**Tech Stack:** 微信小程序原生框架（WXML + WXSS + JS），无第三方依赖。

---

## 文件结构

**新建：**
- components/tag-cloud/tag-cloud.js — 标签云逻辑（接收标签数组，点击冒泡）
- components/tag-cloud/tag-cloud.json — 声明为组件
- components/tag-cloud/tag-cloud.wxml — 分组标题 + 气泡排列
- components/tag-cloud/tag-cloud.wxss — 热力气泡样式（hot 值越大字号越大）
- components/chat-msg-rich/chat-msg-rich.js — 富媒体消息逻辑（文本 + 卡片 + 操作按钮）
- components/chat-msg-rich/chat-msg-rich.json — 声明为组件，引用 food-card 和 tea-card
- components/chat-msg-rich/chat-msg-rich.wxml — 消息布局（头像/气泡/卡片/操作栏）
- components/chat-msg-rich/chat-msg-rich.wxss — 样式

**修改：**
- pages/ai/chat/chat.js — 数据结构升级、标签点击、操作回调
- pages/ai/chat/chat.wxml — 替换 quick-asks 为 tag-cloud、替换 chat-msg 为 chat-msg-rich
- pages/ai/chat/chat.wxss — 新增样式、清理旧样式
- pages/ai/chat/chat.json — 注册新组件
- pp.json — 全局注册 tag-cloud、chat-msg-rich

---

### Task 1: 创建 tag-cloud 标签云组件

**Files:**
- Create: components/tag-cloud/tag-cloud.js
- Create: components/tag-cloud/tag-cloud.json
- Create: components/tag-cloud/tag-cloud.wxml
- Create: components/tag-cloud/tag-cloud.wxss

- [ ] **Step 1: 创建组件 JS 逻辑**

components/tag-cloud/tag-cloud.js:
""javascript
Component({
  properties: {
    groups: {
      type: Array,
      value: []
    }
  },
  methods: {
    onTagTap(e) {
      const { key, text } = e.currentTarget.dataset;
      this.triggerEvent('tagtap', { key, text });
    }
  }
});
""

- [ ] **Step 2: 创建组件 JSON 配置**

components/tag-cloud/tag-cloud.json:
""json
{
  "component": true,
  "usingComponents": {}
}
""

- [ ] **Step 3: 创建组件 WXML 模板**

components/tag-cloud/tag-cloud.wxml:
""xml
<view class="tag-cloud">
  <block wx:for=""{{groups}}"" wx:key=""title"">
    <view class=""tag-group"">
      <text class=""tag-group-title"">{{item.title}}</text>
      <view class=""tag-group-items"">
        <view
          class=""tag-bubble tag-hot{{item.tags.hot > 5 ? ' tag-xl' : item.tags.hot > 2 ? ' tag-lg' : ''}}""
          wx:for=""{{item.tags}}"" wx:for-item=""tag"" wx:key=""key""
          data-key=""{{tag.key}}"" data-text=""{{tag.text}}""
          bindtap=""onTagTap""
        >
          <image class=""tag-icon"" src=""/images/{{tag.icon}}"" mode=""aspectFit"" wx:if=""{{tag.icon}}"" />
          <text>{{tag.text}}</text>
        </view>
      </view>
    </view>
  </block>
</view>
""

- [ ] **Step 4: 创建组件 WXSS 样式**

components/tag-cloud/tag-cloud.wxss:
""css
.tag-cloud{padding:20rpx 24rpx;background:#fff;border-radius:16rpx;margin:16rpx 20rpx;}
.tag-group{margin-bottom:16rpx;}
.tag-group:last-child{margin-bottom:0;}
.tag-group-title{font-size:24rpx;color:#999;margin-bottom:12rpx;display:block;}
.tag-group-items{display:flex;flex-wrap:wrap;gap:12rpx;}
.tag-bubble{display:flex;align-items:center;padding:10rpx 20rpx;background:#FFF0F3;border-radius:28rpx;font-size:26rpx;color:#FF6B81;gap:6rpx;}
.tag-bubble.tag-lg{font-size:30rpx;padding:12rpx 24rpx;background:#FFE0E6;}
.tag-bubble.tag-xl{font-size:34rpx;padding:14rpx 28rpx;background:#FFD0D8;font-weight:bold;}
.tag-icon{width:28rpx;height:28rpx;}
""

---

### Task 2: 创建 chat-msg-rich 富媒体消息组件

**Files:**
- Create: components/chat-msg-rich/chat-msg-rich.js
- Create: components/chat-msg-rich/chat-msg-rich.json
- Create: components/chat-msg-rich/chat-msg-rich.wxml
- Create: components/chat-msg-rich/chat-msg-rich.wxss

- [ ] **Step 1: 创建组件 JS 逻辑**

components/chat-msg-rich/chat-msg-rich.js:
""javascript
Component({
  properties: {
    message: {
      type: Object,
      value: {}
    },
    showActions: {
      type: Boolean,
      value: false
    }
  },
  methods: {
    onCardTap(e) {
      const { type, id } = e.currentTarget.dataset;
      if (type === 'food') {
        wx.navigateTo({ url: '/pages/food/detail/detail?id=' + id });
      } else if (type === 'tea') {
        wx.navigateTo({ url: '/pages/milktea/detail/detail?id=' + id });
      }
    },
    onLike() {
      this.triggerEvent('like', { id: this.properties.message.id });
    },
    onDislike() {
      this.triggerEvent('dislike', { id: this.properties.message.id });
    },
    onWishlist() {
      this.triggerEvent('wishlist', { id: this.properties.message.id, cards: this.properties.message.cards });
    }
  }
});
""

- [ ] **Step 2: 创建组件 JSON 配置**

components/chat-msg-rich/chat-msg-rich.json:
""json
{
  "component": true,
  "usingComponents": {
    "food-card": "/components/food-card/food-card",
    "tea-card": "/components/tea-card/tea-card"
  }
}
""

- [ ] **Step 3: 创建组件 WXML 模板**

components/chat-msg-rich/chat-msg-rich.wxml:
""xml
<view class=""chat-msg {{message.role}}"">
  <image class=""msg-avatar"" src=""/images/{{message.role === 'user' ? 'icon-user-avatar.png' : 'icon-ai-avatar.png'}}"" mode=""aspectFill"" />
  <view class=""msg-body"">
    <view class=""msg-bubble"">{{message.content}}</view>
    <view class=""msg-cards"" wx:if=""{{message.cards && message.cards.length > 0}}"">
      <food-card
        wx:for=""{{message.cards}}"" wx:key=""id""
        wx:if=""{{item.type === 'food'}}""
        food=""{{item.data}}""
        data-type=""food"" data-id=""{{item.data.id}}""
        bindtap=""onCardTap""
      />
      <tea-card
        wx:for=""{{message.cards}}"" wx:key=""id""
        wx:if=""{{item.type === 'tea'}}""
        tea=""{{item.data}}""
        data-type=""tea"" data-id=""{{item.data.id}}""
        bindtap=""onCardTap""
      />
    </view>
    <view class=""msg-actions"" wx:if=""{{showActions && message.role === 'ai'}}"">
      <view class=""msg-action"" bindtap=""onDislike"">
        <image class=""action-icon"" src=""/images/icon-dislike.png"" mode=""aspectFit"" />
      </view>
      <view class=""msg-action"" bindtap=""onLike"">
        <image class=""action-icon"" src=""/images/icon-like.png"" mode=""aspectFit"" />
      </view>
      <view class=""msg-action msg-action-wish"" bindtap=""onWishlist"">
        <image class=""action-icon"" src=""/images/icon-wishlist.png"" mode=""aspectFit"" />
      </view>
    </view>
  </view>
</view>
""

- [ ] **Step 4: 创建组件 WXSS 样式**

components/chat-msg-rich/chat-msg-rich.wxss:
""css
.chat-msg{display:flex;margin-bottom:24rpx;padding:0 20rpx;}
.chat-msg.user{flex-direction:row-reverse;}
.msg-avatar{width:64rpx;height:64rpx;border-radius:50%;flex-shrink:0;}
.msg-body{max-width:75%;}
.chat-msg.user .msg-body{display:flex;flex-direction:column;align-items:flex-end;}
.msg-bubble{padding:16rpx 24rpx;border-radius:20rpx;font-size:28rpx;line-height:1.6;word-break:break-all;}
.chat-msg.user .msg-bubble{background:#FF6B81;color:#fff;margin-right:12rpx;border-top-right-radius:4rpx;}
.chat-msg.ai .msg-bubble{background:#fff;color:#333;margin-left:12rpx;border-top-left-radius:4rpx;}
.msg-cards{margin-top:12rpx;}
.chat-msg.ai .msg-cards{margin-left:12rpx;}
.chat-msg.user .msg-cards{margin-right:12rpx;}
.msg-actions{display:flex;gap:16rpx;margin-top:12rpx;padding-left:12rpx;}
.msg-action{display:flex;align-items:center;justify-content:center;width:48rpx;height:48rpx;border-radius:50%;background:#f5f5f5;}
.msg-action-wish{width:auto;padding:0 18rpx;border-radius:24rpx;background:#FFF0F3;}
.action-icon{width:28rpx;height:28rpx;}
""

---

### Task 3: 更新 chat.js 页面逻辑

**Files:**
- Modify: pages/ai/chat/chat.js

- [ ] **Step 1: 重写 chat.js 数据模型和交互逻辑**

pages/ai/chat/chat.js:
""javascript
const { post } = require('../../../utils/request.js');

const TAG_CLOUD_DATA = [
  {
    title: '餐时',
    tags: [
      { key: 'breakfast', text: '早餐', icon: 'icon-tag-breakfast.png', hot: 4 },
      { key: 'lunch', text: '午餐', icon: 'icon-tag-lunch.png', hot: 6 },
      { key: 'teatime', text: '下午茶', icon: 'icon-tag-teatime.png', hot: 5 },
      { key: 'dinner', text: '晚餐', icon: 'icon-tag-dinner.png', hot: 8 },
      { key: 'midnight', text: '夜宵', icon: 'icon-tag-midnight.png', hot: 3 }
    ]
  },
  {
    title: '心情',
    tags: [
      { key: 'sweet', text: '甜蜜约会', icon: 'icon-tag-sweet.png', hot: 7 },
      { key: 'tired', text: '今天好累', icon: 'icon-tag-tired.png', hot: 2 },
      { key: 'celebrate', text: '想庆祝', icon: 'icon-tag-celebrate.png', hot: 4 },
      { key: 'random', text: '随便吃点', icon: 'icon-tag-random.png', hot: 6 }
    ]
  },
  {
    title: '菜系',
    tags: [
      { key: 'chinese', text: '中餐', icon: 'icon-tag-chinese.png', hot: 9 },
      { key: 'western', text: '西餐', icon: 'icon-tag-western.png', hot: 5 },
      { key: 'japanese', text: '日料', icon: 'icon-tag-japanese.png', hot: 7 },
      { key: 'hotpot', text: '火锅', icon: 'icon-tag-hotpot.png', hot: 8 },
      { key: 'bbq', text: '烧烤', icon: 'icon-tag-bbq.png', hot: 6 }
    ]
  }
];

Page({
  data: {
    messages: [],
    inputText: '',
    loading: false,
    tagGroups: TAG_CLOUD_DATA
  },

  onInput(e) {
    this.setData({ inputText: e.detail.value });
  },

  onTagTap(e) {
    const text = '帮我推荐' + e.detail.text;
    this.setData({ inputText: text }, () => this.onSend());
  },

  async onSend() {
    const text = this.data.inputText.trim();
    if (!text) return;
    const userMsg = { id: 'u_' + Date.now(), role: 'user', content: text, cards: [] };
    const messages = [...this.data.messages, userMsg];
    this.setData({ messages, inputText: '', loading: true });

    try {
      const data = await post('/api/ai/chat', { message: text });
      const aiMsg = {
        id: 'a_' + Date.now(),
        role: 'ai',
        content: data.reply || '让我想想...',
        cards: data.cards || []
      };
      this.setData({ messages: [...this.data.messages, aiMsg], loading: false });
    } catch (e) {
      this.setData({
        messages: [...this.data.messages, {
          id: 'a_' + Date.now(),
          role: 'ai',
          content: 'AI 暂时走神了~ 换个方式问问？',
          cards: []
        }],
        loading: false
      });
    }
  },

  onMsgLike(e) {
    const { id } = e.detail;
    wx.showToast({ title: '已反馈 👍', icon: 'none' });
  },

  onMsgDislike(e) {
    const { id } = e.detail;
    wx.showToast({ title: '已反馈，会继续优化', icon: 'none' });
  },

  onMsgWishlist(e) {
    const { cards } = e.detail;
    wx.showToast({ title: '已加入心愿单', icon: 'success' });
  }
});
""

---

### Task 4: 更新 chat.wxml 模板

**Files:**
- Modify: pages/ai/chat/chat.wxml

- [ ] **Step 1: 替换为新的模板结构**

pages/ai/chat/chat.wxml:
""xml
<view class=""container"">
  <tag-cloud
    wx:if=""{{messages.length === 0}}""
    groups=""{{tagGroups}}""
    bind:tagtap=""onTagTap""
  />

  <view class=""chat-list"">
    <chat-msg-rich
      wx:for=""{{messages}}"" wx:key=""id""
      message=""{{item}}""
      showActions=""{{true}}""
      bind:like=""onMsgLike""
      bind:dislike=""onMsgDislike""
      bind:wishlist=""onMsgWishlist""
    />
    <view wx:if=""{{loading}}"" class=""chat-msg ai"">
      <image class=""msg-avatar"" src=""/images/icon-ai-avatar.png"" mode=""aspectFill"" />
      <view class=""msg-bubble typing"">思考中...</view>
    </view>
  </view>

  <view class=""chat-input-bar"">
    <view class=""input-row"">
      <input class=""chat-input"" placeholder=""输入想吃的..." value=""{{inputText}}"" bindinput=""onInput""
             confirm-type=""send"" bindconfirm=""onSend"" />
      <image class=""send-icon"" src=""/images/icon-send.png"" mode=""aspectFit""
             bindtap=""onSend"" wx:if=""{{inputText.trim() && !loading}}"" />
    </view>
  </view>
</view>
""

---

### Task 5: 更新 chat.wxss 样式

**Files:**
- Modify: pages/ai/chat/chat.wxss

- [ ] **Step 1: 重写样式文件**

pages/ai/chat/chat.wxss:
""css
.container{display:flex;flex-direction:column;height:100vh;background:#FFF5F5;}
.chat-list{flex:1;padding-top:8rpx;padding-bottom:120rpx;}
.chat-msg{display:flex;margin-bottom:24rpx;padding:0 20rpx;}
.chat-msg.ai .msg-avatar{width:64rpx;height:64rpx;border-radius:50%;flex-shrink:0;}
.msg-bubble.typing{background:#fff;color:#999;font-style:italic;padding:16rpx 24rpx;border-radius:20rpx;font-size:28rpx;margin-left:12rpx;border-top-left-radius:4rpx;}

.chat-input-bar{position:fixed;bottom:0;left:0;right:0;background:#fff;box-shadow:0 -2rpx 20rpx rgba(0,0,0,0.05);padding:16rpx 20rpx;padding-bottom:calc(16rpx + env(safe-area-inset-bottom));}
.input-row{display:flex;align-items:center;}
.chat-input{flex:1;background:#FFF5F5;border-radius:40rpx;padding:16rpx 24rpx;font-size:28rpx;}
.send-icon{width:48rpx;height:48rpx;margin-left:16rpx;flex-shrink:0;}
""

---

### Task 6: 更新 chat.json 页面配置

**Files:**
- Modify: pages/ai/chat/chat.json

- [ ] **Step 1: 注册新组件**

pages/ai/chat/chat.json:
""json
{
  ""navigationBarTitleText"": ""AI 推荐"",
  ""usingComponents"": {
    ""tag-cloud"": ""/components/tag-cloud/tag-cloud"",
    ""chat-msg-rich"": ""/components/chat-msg-rich/chat-msg-rich""
  }
}
""

---

### Task 7: 更新 app.json 全局配置

**Files:**
- Modify: pp.json

- [ ] **Step 1: 在 usingComponents 中注册新组件**

在 pp.json 的 usingComponents 中添加：
""json
""tag-cloud"": ""/components/tag-cloud/tag-cloud"",
""chat-msg-rich"": ""/components/chat-msg-rich/chat-msg-rich""
""

完整 usingComponents 节应变为：
""json
""usingComponents"": {
  ""food-card"": ""/components/food-card/food-card"",
  ""tea-card"": ""/components/tea-card/tea-card"",
  ""order-card"": ""/components/order-card/order-card"",
  ""status-tag"": ""/components/status-tag/status-tag"",
  ""empty-state"": ""/components/empty-state/empty-state"",
  ""loading"": ""/components/loading/loading"",
  ""tag-cloud"": ""/components/tag-cloud/tag-cloud"",
  ""chat-msg-rich"": ""/components/chat-msg-rich/chat-msg-rich""
}
""

---

### Task 8: 图标文件准备

**Files:**
- Create: lovefood-miniapp/images/icon-ai-avatar.png
- Create: lovefood-miniapp/images/icon-user-avatar.png
- Create: lovefood-miniapp/images/icon-send.png
- Create: lovefood-miniapp/images/icon-like.png
- Create: lovefood-miniapp/images/icon-dislike.png
- Create: lovefood-miniapp/images/icon-wishlist.png
- Create: lovefood-miniapp/images/icon-tag-breakfast.png
- Create: lovefood-miniapp/images/icon-tag-lunch.png
- Create: lovefood-miniapp/images/icon-tag-teatime.png
- Create: lovefood-miniapp/images/icon-tag-dinner.png
- Create: lovefood-miniapp/images/icon-tag-midnight.png
- Create: lovefood-miniapp/images/icon-tag-sweet.png
- Create: lovefood-miniapp/images/icon-tag-tired.png
- Create: lovefood-miniapp/images/icon-tag-celebrate.png
- Create: lovefood-miniapp/images/icon-tag-random.png
- Create: lovefood-miniapp/images/icon-tag-chinese.png
- Create: lovefood-miniapp/images/icon-tag-western.png
- Create: lovefood-miniapp/images/icon-tag-japanese.png
- Create: lovefood-miniapp/images/icon-tag-hotpot.png
- Create: lovefood-miniapp/images/icon-tag-bbq.png

- [ ] **Step 1: 下载 20 个核心图标到 lovefood-miniapp/images/ 目录**

> ⚠️ 此步骤需人工操作——请根据上方文件名清单下载图标（推荐 iconfont / flaticon / Feather Icons），
> 统一 64×64 px PNG，保存到 lovefood-miniapp/images/。
> 以下 11 个为预留图标，本次不阻塞：icon-clear, icon-history, icon-voice, icon-image, icon-share, icon-refresh, icon-star, icon-price, icon-spicy, icon-location, icon-time

- [ ] **Step 2: 验证图标文件存在**

Run: ls lovefood-miniapp/images/icon-*.png | wc -l
Expected: >= 20 files
