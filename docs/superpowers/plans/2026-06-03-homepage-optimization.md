# Homepage 优化 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) to implement this plan task-by-task.

**Goal:** 首页加载骨架屏、下拉刷新、空状态引导、错误重试、Bug修复

**Architecture:** 同一页面内改造，新增骨架屏组件（纯CSS）、2个状态切换（loading/error/empty/content），不引入新依赖

**Tech Stack:** 微信小程序原生（WXML + WXSS + JS），纯 CSS shimmer 动画

---

### Task 1: home.json 配置 + home.js 状态改造

**Files:**
- Modify: lovefood-miniapp/pages/home/home.json
- Modify: lovefood-miniapp/pages/home/home.js

- [ ] **Step 1: 修改 home.json 开启下拉刷新**

`json
{"navigationBarTitleText":"LoveFood","enablePullDownRefresh":true}
`

- [ ] **Step 2: 修改 home.js 新增骨架屏状态、错误状态、下拉刷新、重试**

`javascript
const { get } = require('../../utils/request.js');

Page({
  data: {
    coupleInfo: { wishCount: 0, daysTogether: 0 },
    quickEntries: [
      { name: '想吃饭', icon: '/images/icon-wish-meal.png', type: 'meal' },
      { name: '想喝奶茶', icon: '/images/icon-wish-tea.png', type: 'milktea' },
      { name: '想吃零食', icon: '/images/icon-wish-snack.png', type: 'snack' },
      { name: '想要礼物', icon: '/images/icon-wish-gift.png', type: 'gift' }
    ],
    aiRecommendations: [],
    recentActivities: [],
    hotFoods: [],
    hotTeas: [],
    loading: true,
    loadError: false
  },

  onShow() {
    this.loadHomeData();
  },

  onPullDownRefresh() {
    this.loadHomeData().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  async loadHomeData() {
    this.setData({ loading: true, loadError: false });
    try {
      const data = await get('/api/home');
      this.setData({
        coupleInfo: data.coupleInfo || { wishCount: 0, daysTogether: 0 },
        quickEntries: data.quickEntries || this.data.quickEntries,
        aiRecommendations: data.aiRecommendations || [],
        recentActivities: data.recentActivities || [],
        hotFoods: data.hotFoods || [],
        hotTeas: data.hotTeas || [],
        loading: false,
        loadError: false
      });
    } catch (e) {
      this.setData({ loading: false, loadError: true });
    }
  },

  onRetry() {
    this.loadHomeData();
  },

  onSearchTap() {
    wx.navigateTo({ url: '/pages/food/list/list' });
  },

  onQuickEntry(e) {
    const type = e.currentTarget.dataset.type;
    wx.navigateTo({ url: '/pages/wish/create/create?type=' + type });
  },

  onAIChat() {
    wx.navigateTo({ url: '/pages/ai/chat/chat' });
  },

  onGoWish() {
    wx.navigateTo({ url: '/pages/wish/create/create' });
  },

  onActivityTap(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/order/detail/detail?id=' + id });
  }
});
`

- [ ] **Step 3: 验证 JS 语法**

`powershell
node -e "require('C:/Users/admin/Documents/project/project_260601_xiaowu_1/lovefood-miniapp/pages/home/home.js')"
`

Expected: No syntax error (will throw module-not-found for ../../utils/request.js but that's expected)

---

### Task 2: WXML 骨架屏 + 状态切换

**Files:**
- Modify: lovefood-miniapp/pages/home/home.wxml

- [ ] **Step 1: 实现完整的 WXML（骨架屏 + 内容 + 错误 + 空状态）**

`xml
<view class="container">
  <!-- 搜索栏始终显示 -->
  <view class="search-bar">
    <view class="search-input" bindtap="onSearchTap">
      <image class="search-icon" src="/images/icon-search.png" mode="aspectFit"></image>
      <text class="search-placeholder">搜索想吃的美食...</text>
    </view>
  </view>

  <!-- 骨架屏 -->
  <view class="skeleton" wx:if="{{loading}}">
    <view class="sk-couple">
      <view class="sk-avatar"></view>
      <view class="sk-heart"></view>
      <view class="sk-avatar"></view>
    </view>
    <view class="sk-grid">
      <view class="sk-quick"></view>
      <view class="sk-quick"></view>
      <view class="sk-quick"></view>
      <view class="sk-quick"></view>
    </view>
    <view class="sk-row sk-row-short"></view>
    <view class="sk-row"></view>
    <view class="sk-row"></view>
  </view>

  <!-- 错误状态 -->
  <view class="error-state" wx:elif="{{loadError}}">
    <image class="error-img" src="/images/illust-empty-wish.png" mode="aspectFit"></image>
    <text class="error-text">网络开小差了</text>
    <view class="error-btn" bindtap="onRetry">重试</view>
  </view>

  <!-- 正常内容 -->
  <block wx:else>
    <!-- 情侣状态卡片 -->
    <view class="couple-card">
      <view class="couple-card-inner">
        <image class="couple-avatar" src="{{coupleInfo.boyAvatar || '/images/icon-boy-avatar.png'}}" mode="aspectFill"></image>
        <view class="couple-center">
          <image class="couple-heart" src="/images/icon-heart.png" mode="aspectFit"></image>
          <text class="couple-stats">已实现 {{coupleInfo.wishCount}} 个心愿 · 在一起 {{coupleInfo.daysTogether}} 天</text>
        </view>
        <image class="couple-avatar" src="{{coupleInfo.girlAvatar || '/images/icon-girl-avatar.png'}}" mode="aspectFill"></image>
      </view>
    </view>

    <!-- 快捷心愿入口 -->
    <view class="quick-section">
      <view class="quick-grid">
        <view class="quick-item" wx:for="{{quickEntries}}" wx:key="type" bindtap="onQuickEntry" data-type="{{item.type}}">
          <image class="quick-icon" src="{{item.icon}}" mode="aspectFit"></image>
          <text class="quick-label">{{item.name}}</text>
          <image class="quick-arrow" src="/images/icon-arrow-right.png" mode="aspectFit"></image>
        </view>
      </view>
    </view>

    <!-- AI 推荐 -->
    <view class="section ai-section" wx:if="{{aiRecommendations.length > 0}}">
      <view class="ai-header">
        <image class="ai-avatar" src="/images/icon-ai-avatar.png" mode="aspectFill"></image>
        <view class="ai-bubble">
          <image class="ai-bubble-icon" src="/images/icon-emoji-sparkle.png" mode="aspectFit"></image>
          <text class="ai-bubble-text">今天为你推荐...</text>
        </view>
      </view>
      <food-card wx:for="{{aiRecommendations}}" wx:key="id" food="{{item}}" />
      <view class="ai-chat-entry" bindtap="onAIChat">
        <text class="ai-chat-text">和 AI 聊聊</text>
        <image class="ai-chat-arrow" src="/images/icon-arrow-right.png" mode="aspectFit"></image>
      </view>
    </view>

    <!-- 最近动态 -->
    <view class="section activity-section" wx:if="{{recentActivities.length > 0}}">
      <view class="section-hd">
        <image class="title-icon" src="/images/icon-history.png" mode="aspectFit"></image>
        <text class="section-title">最近动态</text>
      </view>
      <view class="activity-list">
        <view class="activity-item" wx:for="{{recentActivities}}" wx:key="id" bindtap="onActivityTap" data-id="{{item.orderId}}">
          <image class="activity-dot" src="{{item.type === 'COMPLETED' ? '/images/icon-dot-green.png' : (item.type === 'IN_PROGRESS' ? '/images/icon-dot-orange.png' : '/images/icon-dot-gray.png')}}" mode="aspectFit"></image>
          <view class="activity-content">
            <text class="activity-text">{{item.text}}</text>
            <text class="activity-time">{{item.time}}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态引导（无 AI 且无动态） -->
    <view class="section empty-guide" wx:if="{{aiRecommendations.length === 0 && recentActivities.length === 0}}">
      <image class="empty-img" src="/images/illust-empty-wish.png" mode="aspectFit"></image>
      <text class="empty-text">还没有心愿，去许个愿吧～</text>
      <view class="empty-btn" bindtap="onGoWish">去许愿</view>
    </view>

    <!-- 兜底：热门 -->
    <view class="section fallback-section" wx:if="{{hotFoods.length > 0 || hotTeas.length > 0}}">
      <view class="section-hd" wx:if="{{hotFoods.length > 0}}">
        <image class="title-icon" src="/images/icon-dish.png" mode="aspectFit"></image>
        <text class="section-title">热门美食</text>
      </view>
      <food-card wx:for="{{hotFoods}}" wx:key="id" food="{{item}}" />
      <view class="section-hd" wx:if="{{hotTeas.length > 0}}" style="margin-top:30rpx;">
        <image class="title-icon" src="/images/icon-cup.png" mode="aspectFit"></image>
        <text class="section-title">热门奶茶</text>
      </view>
      <tea-card wx:for="{{hotTeas}}" wx:key="id" tea="{{item}}" />
    </view>
  </block>
</view>
`

- [ ] **Step 2: 验证旧结构已替换**

`powershell
Select-String -Path "C:\Users\admin\Documents\project\project_260601_xiaowu_1\lovefood-miniapp\pages\home\home.wxml" -Pattern "<loading|发现美食"
`

Expected: No matches.

---

### Task 3: WXSS 骨架屏 + 空状态 + 错误状态样式

**Files:**
- Modify: lovefood-miniapp/pages/home/home.wxss

- [ ] **Step 1: 替换全部 WXSS 内容**

`css
/* ========== 搜索栏 ========== */
.search-bar{padding:20rpx 0;}
.search-input{display:flex;align-items:center;background:#fff;border-radius:40rpx;padding:16rpx 24rpx;box-shadow:0 2rpx 12rpx rgba(255,107,129,0.08);}
.search-icon{width:36rpx;height:36rpx;margin-right:12rpx;}
.search-placeholder{color:#999;font-size:26rpx;}

/* ========== 骨架屏 ========== */
@keyframes shimmer{0%{background-position:-400rpx 0;}100%{background-position:400rpx 0;}}
.sk-couple{display:flex;align-items:center;justify-content:center;padding:32rpx 24rpx;margin-top:20rpx;background:#fff;border-radius:24rpx;}
.sk-avatar{width:120rpx;height:120rpx;border-radius:60rpx;background:linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%);background-size:800rpx 100%;animation:shimmer 1.5s infinite;}
.sk-heart{width:48rpx;height:48rpx;border-radius:24rpx;margin:0 32rpx;background:linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%);background-size:800rpx 100%;animation:shimmer 1.5s infinite;}
.sk-grid{display:flex;flex-wrap:wrap;justify-content:space-between;margin-top:20rpx;}
.sk-quick{width:calc(50% - 10rpx);height:160rpx;border-radius:20rpx;margin-bottom:20rpx;background:linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%);background-size:800rpx 100%;animation:shimmer 1.5s infinite;}
.sk-row{height:60rpx;border-radius:12rpx;margin-top:20rpx;background:linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%);background-size:800rpx 100%;animation:shimmer 1.5s infinite;}
.sk-row-short{width:60%;}
.sk-row:nth-child(5){animation-delay:0.1s;}
.sk-row:nth-child(6){animation-delay:0.2s;}

/* ========== 错误状态 ========== */
.error-state{display:flex;flex-direction:column;align-items:center;padding:120rpx 0;}
.error-img{width:240rpx;height:240rpx;margin-bottom:24rpx;opacity:0.6;}
.error-text{font-size:28rpx;color:#999;margin-bottom:32rpx;}
.error-btn{background:#FF6B81;color:#fff;font-size:28rpx;padding:16rpx 64rpx;border-radius:40rpx;}

/* ========== 空状态引导 ========== */
.empty-guide{display:flex;flex-direction:column;align-items:center;padding:80rpx 0;}
.empty-img{width:240rpx;height:240rpx;margin-bottom:24rpx;}
.empty-text{font-size:28rpx;color:#999;margin-bottom:32rpx;}
.empty-btn{background:#FF6B81;color:#fff;font-size:28rpx;padding:16rpx 64rpx;border-radius:40rpx;}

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
.ai-bubble{display:flex;align-items:center;background:#FFF0F3;border-radius:16rpx;padding:16rpx 24rpx;max-width:500rpx;}
.ai-bubble-icon{width:32rpx;height:32rpx;margin-right:8rpx;flex-shrink:0;}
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
.section-hd{display:flex;align-items:center;margin-bottom:20rpx;}
.section-title{font-size:32rpx;font-weight:bold;color:#333;}
.title-icon{width:36rpx;height:36rpx;margin-right:10rpx;flex-shrink:0;}

/* ========== 兜底区域 ========== */
.fallback-section{margin-top:30rpx;}
`

- [ ] **Step 2: 验证 CSS 无重复属性**

`powershell
Select-String -Path "C:\Users\admin\Documents\project\project_260601_xiaowu_1\lovefood-miniapp\pages\home\home.wxss" -Pattern "display:flex;display:flex"
`

Expected: No matches.

---

### Task 4: 端到端验证

**Files:**
- Verify: pages/home/ (all 3 files)

- [ ] **Step 1: 验证 WXML-JS 绑定一致性**

`powershell
 = Get-Content "C:\Users\admin\Documents\project\project_260601_xiaowu_1\lovefood-miniapp\pages\home\home.wxml" -Raw
 = Get-Content "C:\Users\admin\Documents\project\project_260601_xiaowu_1\lovefood-miniapp\pages\home\home.js" -Raw
 = [regex]::Matches(, 'bindtap="(\w+)"') | % { .Groups[1].Value } | Sort-Object -Unique
foreach ( in ) {
    if ( -match ) { Write-Host "  ✅ " } else { Write-Host "  ❌  MISSING" }
}
`

Expected: All bindtap methods found (onSearchTap, onQuickEntry, onAIChat, onGoWish, onRetry, onActivityTap).

- [ ] **Step 2: 验证骨架屏 CSS 动画存在**

`powershell
Select-String -Path "C:\Users\admin\Documents\project\project_260601_xiaowu_1\lovefood-miniapp\pages\home\home.wxss" -Pattern "@keyframes shimmer"
`

Expected: 1 match.

- [ ] **Step 3: 验证 hotTeas 已展示**

`powershell
Select-String -Path "C:\Users\admin\Documents\project\project_260601_xiaowu_1\lovefood-miniapp\pages\home\home.wxml" -Pattern "hotTeas"
`

Expected: At least 1 match in WXML (tea-card wx:for).

- [ ] **Step 4: 验证 AI 气泡图标已修正为 icon-emoji-sparkle**

`powershell
Select-String -Path "C:\Users\admin\Documents\project\project_260601_xiaowu_1\lovefood-miniapp\pages\home\home.wxml" -Pattern "ai-bubble-icon.*icon-emoji-sparkle"
`

Expected: 1 match.
