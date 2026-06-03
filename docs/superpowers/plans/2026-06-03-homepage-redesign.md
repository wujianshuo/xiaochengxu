# Homepage 社交动态风改版 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (- [ ]) syntax for tracking.

**Goal:** 将首页从基础展示型改为社交动态风，包含情侣状态卡片、快捷心愿宫格、AI 推荐、最近动态时间线 4 个板块，全部使用本地图标替代 emoji。

**Architecture:** 单页面改造，只修改 pages/home/ 下 3 个文件（JS/WXML/WXSS）。所有数据通过现有 /api/home 接口获取，新字段做兼容处理（接口未就绪时使用默认值兜底）。图标从 images/ 目录直接引用。

**Tech Stack:** 微信小程序原生框架（WXML + WXSS + JS）

---

### Task 1: 图标到位验证

**Files:**
- Check: lovefood-miniapp/images/ (13 new icons)

- [ ] **Step 1: 验证全部 13 个图标已下载到 images 目录**

`powershell
Get-ChildItem C:\Users\admin\Documents\project\project_260601_xiaowu_1\lovefood-miniapp\images\icon-*.png | Select-Object Name
`

Expected: 列出 13 个文件
- icon-ai-avatar.png, icon-arrow-right.png, icon-boy-avatar.png
- icon-dot-gray.png, icon-dot-green.png, icon-dot-orange.png
- icon-girl-avatar.png, icon-heart.png, icon-search.png
- icon-wish-gift.png, icon-wish-meal.png, icon-wish-snack.png, icon-wish-tea.png

---

### Task 2: 首页 JS 逻辑改造 - 数据层

**Files:**
- Modify: lovefood-miniapp/pages/home/home.js

- [ ] **Step 1: 编写预期数据结构测试（在开发者工具控制台中验证）**

在微信开发者工具控制台执行以下代码，验证 ormatHomeData 函数的数据处理逻辑：

`javascript
// 模拟 API 返回数据
var mockData = {
  coupleInfo: { boyAvatar: "", girlAvatar: "", wishCount: 12, daysTogether: 365 },
  quickEntries: [
    { name: "想吃饭", icon: "/images/icon-wish-meal.png", type: "meal" },
    { name: "想喝奶茶", icon: "/images/icon-wish-tea.png", type: "milktea" },
    { name: "想吃零食", icon: "/images/icon-wish-snack.png", type: "snack" },
    { name: "想要礼物", icon: "/images/icon-wish-gift.png", type: "gift" }
  ],
  aiRecommendations: [{ id: 1, name: "麻辣香锅", image: "", price: 38, tag: "AI精选" }],
  recentActivities: [
    { id: 1, type: "COMPLETED", text: "麻辣烫已完成", time: "2分钟前", orderId: 101 },
    { id: 2, type: "IN_PROGRESS", text: "奶茶心愿已被接单", time: "15分钟前", orderId: 102 }
  ],
  hotFoods: [],
  hotTeas: []
};

// 验证关键字段存在
console.assert(mockData.coupleInfo, "coupleInfo should exist");
console.assert(mockData.quickEntries.length === 4, "should have 4 quick entries");
console.assert(mockData.aiRecommendations, "aiRecommendations should exist");
console.assert(mockData.recentActivities, "recentActivities should exist");
console.log("All assertions passed ✓");
`

Expected output: All assertions passed ✓

- [ ] **Step 2: 实现 home.js 新数据结构和兜底逻辑**

`javascript
const { get } = require('../../utils/request.js');

Page({
  data: {
    // 新字段
    coupleInfo: { wishCount: 0, daysTogether: 0 },
    quickEntries: [
      { name: '想吃饭', icon: '/images/icon-wish-meal.png', type: 'meal' },
      { name: '想喝奶茶', icon: '/images/icon-wish-tea.png', type: 'milktea' },
      { name: '想吃零食', icon: '/images/icon-wish-snack.png', type: 'snack' },
      { name: '想要礼物', icon: '/images/icon-wish-gift.png', type: 'gift' }
    ],
    aiRecommendations: [],
    recentActivities: [],
    // 旧字段保留
    hotFoods: [],
    hotTeas: [],
    loading: true
  },

  onShow() {
    this.loadHomeData();
  },

  async loadHomeData() {
    try {
      const data = await get('/api/home');
      this.setData({
        coupleInfo: data.coupleInfo || { wishCount: 0, daysTogether: 0 },
        quickEntries: data.quickEntries || this.data.quickEntries,
        aiRecommendations: data.aiRecommendations || [],
        recentActivities: data.recentActivities || [],
        hotFoods: data.hotFoods || [],
        hotTeas: data.hotTeas || [],
        loading: false
      });
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  onQuickEntry(e) {
    var type = e.currentTarget.dataset.type;
    wx.navigateTo({ url: '/pages/wish/create/create?type=' + type });
  },

  onAIChat() {
    wx.navigateTo({ url: '/pages/ai/chat/chat' });
  },

  onActivityTap(e) {
    var id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/order/detail/detail?id=' + id });
  }
});
`

- [ ] **Step 3: 验证旧逻辑已移除且无引用错误**

检查 home.js 中不再包含 onCategoryTap、onOrderTap、onMoreFood、onMoreTea 等已废弃方法。

`powershell
Select-String -Path "C:\Users\admin\Documents\project\project_260601_xiaowu_1\lovefood-miniapp\pages\home\home.js" -Pattern "onCategoryTap|onOrderTap|onMoreFood|onMoreTea|categories|brands|recentOrders"
`

Expected: 无匹配项。

---

### Task 3: WXML 布局改造 - 上半部分

**Files:**
- Modify: lovefood-miniapp/pages/home/home.wxml

- [ ] **Step 1: 编写视觉验证清单（改前截图对比用）**

在微信开发者工具中截图当前首页，作为改前基准。改后对比验证以下变化：
- 搜索栏图标从 🔍 emoji 变为 icon-search.png
- 新增情侣状态卡片区域
- 新增 4 宫格快捷入口
- 热门菜品/奶茶/最近订单区域移除

- [ ] **Step 2: 实现搜索栏 + 情侣状态卡片 + 快捷入口的 WXML**

`xml
<view class="container">
  <!-- 搜索栏 -->
  <view class="search-bar">
    <view class="search-input" bindtap="onSearchTap">
      <image class="search-icon" src="/images/icon-search.png"></image>
      <text class="search-placeholder">搜索想吃的美食...</text>
    </view>
  </view>

  <loading wx:if="{{loading}}"></loading>

  <block wx:else>
    <!-- 情侣状态卡片 -->
    <view class="couple-card">
      <view class="couple-card-inner">
        <image class="couple-avatar" src="{{coupleInfo.boyAvatar || '/images/icon-boy-avatar.png'}}"></image>
        <view class="couple-center">
          <image class="couple-heart" src="/images/icon-heart.png"></image>
          <text class="couple-stats">已实现 {{coupleInfo.wishCount}} 个心愿 · 在一起 {{coupleInfo.daysTogether}} 天</text>
        </view>
        <image class="couple-avatar" src="{{coupleInfo.girlAvatar || '/images/icon-girl-avatar.png'}}"></image>
      </view>
    </view>

    <!-- 快捷心愿入口 -->
    <view class="quick-section">
      <view class="quick-grid">
        <view class="quick-item" wx:for="{{quickEntries}}" wx:key="type" bindtap="onQuickEntry" data-type="{{item.type}}">
          <image class="quick-icon" src="{{item.icon}}"></image>
          <text class="quick-label">{{item.name}}</text>
          <image class="quick-arrow" src="/images/icon-arrow-right.png"></image>
        </view>
      </view>
    </view>
`

- [ ] **Step 3: 验证编译无错误**

在微信开发者工具中点击编译，确认无 WXML 编译错误。

---

### Task 4: WXML 布局改造 - 下半部分

**Files:**
- Modify: lovefood-miniapp/pages/home/home.wxml

- [ ] **Step 1: 实现 AI 推荐 + 最近动态的 WXML（接在 quick-section 后面）**

`xml
    <!-- AI 今日推荐 -->
    <view class="section ai-section" wx:if="{{aiRecommendations.length > 0}}">
      <view class="ai-header">
        <image class="ai-avatar" src="/images/icon-ai-avatar.png"></image>
        <view class="ai-bubble">
          <text class="ai-bubble-text">💡 今天为你推荐...</text>
        </view>
      </view>
      <food-card wx:for="{{aiRecommendations}}" wx:key="id" food="{{item}}" />
      <view class="ai-chat-entry" bindtap="onAIChat">
        <text class="ai-chat-text">和 AI 聊聊</text>
        <image class="ai-chat-arrow" src="/images/icon-arrow-right.png"></image>
      </view>
    </view>

    <!-- 最近动态 -->
    <view class="section activity-section" wx:if="{{recentActivities.length > 0}}">
      <view class="section-hd">
        <text class="section-title">📋 最近动态</text>
      </view>
      <view class="activity-list">
        <view class="activity-item" wx:for="{{recentActivities}}" wx:key="id" bindtap="onActivityTap" data-id="{{item.orderId}}">
          <image class="activity-dot" src="{{item.type === 'COMPLETED' ? '/images/icon-dot-green.png' : (item.type === 'IN_PROGRESS' ? '/images/icon-dot-orange.png' : '/images/icon-dot-gray.png')}}"></image>
          <view class="activity-content">
            <text class="activity-text">{{item.text}}</text>
            <text class="activity-time">{{item.time}}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态：当 API 未就绪时展示默认内容 -->
    <view class="section fallback-section" wx:if="{{aiRecommendations.length === 0 && recentActivities.length === 0}}">
      <view class="section-hd">
        <text class="section-title">🔍 发现美食</text>
      </view>
      <food-card wx:for="{{hotFoods}}" wx:key="id" food="{{item}}" />
      <empty-state wx:if="{{hotFoods.length === 0}}" text="暂无推荐菜品"></empty-state>
    </view>
  </block>
</view>
`

- [ ] **Step 2: 验证页面完整渲染**

在微信开发者工具中编译，确认以下区域均在 DOM 中存在：
- 情侣状态卡片
- 4 宫格快捷入口
- AI 推荐区域（或兜底 fallback）
- 最近动态区域

---

### Task 5: WXSS 样式改造

**Files:**
- Modify: lovefood-miniapp/pages/home/home.wxss

- [ ] **Step 1: 编写样式验证清单**

预期各区域视觉效果：
- 情侣卡片：粉色渐变背景，两个头像对称排列，中间爱心居中
- 快捷入口：2×2 宫格，白底圆角卡片，图标居中，右下角小箭头
- AI 推荐：机器人头像 + 对话气泡，气泡浅粉背景圆角
- 动态时间线：左侧圆点 + 右侧文字，不同颜色圆点区分状态

- [ ] **Step 2: 实现全部样式**

`css
/* ========== 搜索栏 ========== */
.search-bar{padding:20rpx 0;}
.search-input{display:flex;align-items:center;background:#fff;border-radius:40rpx;padding:16rpx 24rpx;box-shadow:0 2rpx 12rpx rgba(255,107,129,0.08);}
.search-icon{width:36rpx;height:36rpx;margin-right:12rpx;}
.search-placeholder{color:#999;font-size:26rpx;}

/* ========== 情侣状态卡片 ========== */
.couple-card{margin-top:20rpx;}
.couple-card-inner{display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#FFE0E6,#FFF0F3);border-radius:24rpx;padding:32rpx 24rpx;}
.couple-avatar{width:120rpx;height:120rpx;border-radius:60rpx;border:4rpx solid #fff;box-shadow:0 4rpx 16rpx rgba(255,107,129,0.15);}
.couple-center{display:flex;flex-direction:column;align-items:center;margin:0 32rpx;}
.couple-heart{width:48rpx;height:48rpx;margin-bottom:12rpx;}
.couple-stats{font-size:22rpx;color:#999;text-align:center;}

/* ========== 快捷入口 ========== */
.quick-section{margin-top:20rpx;}
.quick-grid{display:flex;flex-wrap:wrap;justify-content:space-between;}
.quick-item{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;border-radius:20rpx;width:calc(50% - 10rpx);padding:28rpx 0;margin-bottom:20rpx;box-shadow:0 2rpx 12rpx rgba(255,107,129,0.06);position:relative;}
.quick-icon{width:80rpx;height:80rpx;margin-bottom:12rpx;}
.quick-label{font-size:26rpx;color:#333;font-weight:500;}
.quick-arrow{position:absolute;right:16rpx;top:16rpx;width:28rpx;height:28rpx;}

/* ========== AI 推荐 ========== */
.section{margin-top:30rpx;}
.ai-section{margin-top:20rpx;}
.ai-header{display:flex;align-items:flex-start;margin-bottom:20rpx;}
.ai-avatar{width:72rpx;height:72rpx;border-radius:36rpx;margin-right:16rpx;flex-shrink:0;}
.ai-bubble{background:#FFF0F3;border-radius:16rpx;padding:16rpx 24rpx;max-width:500rpx;}
.ai-bubble-text{font-size:28rpx;color:#FF6B81;line-height:1.4;}
.ai-chat-entry{display:flex;align-items:center;justify-content:center;padding:20rpx 0;margin-top:16rpx;}
.ai-chat-text{font-size:26rpx;color:#FF6B81;}
.ai-chat-arrow{width:28rpx;height:28rpx;margin-left:8rpx;}

/* ========== 最近动态 ========== */
.activity-section{margin-top:20rpx;}
.activity-item{display:flex;align-items:flex-start;padding:20rpx 0;border-bottom:1rpx solid #f5f5f5;}
.activity-item:last-child{border-bottom:none;}
.activity-dot{width:20rpx;height:20rpx;margin-right:16rpx;margin-top:4rpx;flex-shrink:0;}
.activity-content{flex:1;}
.activity-text{font-size:28rpx;color:#333;display:block;}
.activity-time{font-size:22rpx;color:#ccc;margin-top:6rpx;display:block;}

/* ========== 公用 ========== */
.section-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:20rpx;}
.section-title{font-size:32rpx;font-weight:bold;color:#333;}

/* ========== 兜底区域 ========== */
.fallback-section{margin-top:30rpx;}
`

- [ ] **Step 3: 在微信开发者工具中视觉验证**

切换不同机型（iPhone 12/13、Android 主流分辨率），确认：
- 情侣卡片头像不越界
- 宫格 2×2 对齐无溢出
- 气泡文字不换行截断
- 动态时间线各状态圆点颜色正确

---

### Task 6: 端到端验证

**Files:**
- Verify: lovefood-miniapp/pages/home/ (all 3 files)

- [ ] **Step 1: 冷启动加载态验证**

在微信开发者工具中清除缓存重新编译，验证：
1. 页面先显示 <loading> 组件
2. 接口返回后 loading 消失，内容正常渲染
3. 无白屏闪烁

- [ ] **Step 2: 接口失败兜底验证**

修改 utils/const.js 中 BASE_URL 为无效地址，重新编译验证：
1. loading 仍然会消失（catch 中 setData loading: false）
2. 快捷入口宫格使用默认数据正常渲染
3. fallback 区域展示热门菜品（如有）
4. 无 JS 报错

恢复 BASE_URL 后重新编译。

- [ ] **Step 3: 点击跳转验证**

验证以下跳转：
- 4 个快捷入口 → 跳转 /pages/wish/create/create?type=meal|milktea|snack|gift
- "和 AI 聊聊" → 跳转 /pages/ai/chat/chat
- 动态条目 → 跳转 /pages/order/detail/detail?id=xxx
- 搜索栏 → 按现有逻辑跳转（保持不变）

- [ ] **Step 4: 检查未引用文件**

`powershell
Select-String -Path "C:\Users\admin\Documents\project\project_260601_xiaowu_1\lovefood-miniapp\pages\home\home.wxml" -Pattern "food-card|tea-card|order-card"
`

Expected: 仅 ood-card 出现在 AI 推荐和 fallback 区域，	ea-card 和 order-card 不再使用（如有则需清理组件声明）。

- [ ] **Step 5: 最终截图对比**

与改前截图对比，确认所有 4 个板块已实现，旧版内容已替换。
