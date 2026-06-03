# 「我的」页面改进 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (- [ ]) syntax for tracking.

**Goal:** 将「我的」页面从简陋 emoji 列表改造成功能完整的集中列表式页面，所有图标替换为本地线性 PNG。

**Architecture:** 纯前端改造，不改动后端接口。页面自上而下分为用户信息卡片、订单统计栏、功能菜单组、其他设置组、底部退出栏五块。未就绪页面统一 toast 提示。

**Tech Stack:** 微信小程序原生框架（WXML + WXSS + JS）

---

### Task 1: 图标文件准备

**Files:**
- Create: lovefood-miniapp/images/icon-dish.png
- Create: lovefood-miniapp/images/icon-cup.png
- Create: lovefood-miniapp/images/icon-receipt.png
- Create: lovefood-miniapp/images/icon-heart.png
- Create: lovefood-miniapp/images/icon-bell.png
- Create: lovefood-miniapp/images/icon-location.png
- Create: lovefood-miniapp/images/icon-users.png
- Create: lovefood-miniapp/images/icon-trophy.png
- Create: lovefood-miniapp/images/icon-sliders.png
- Create: lovefood-miniapp/images/icon-help-circle.png
- Create: lovefood-miniapp/images/icon-clock.png
- Create: lovefood-miniapp/images/icon-loader.png
- Create: lovefood-miniapp/images/icon-check-circle.png
- Create: lovefood-miniapp/images/icon-chevron-right.png
- Create: lovefood-miniapp/images/icon-edit.png
- Create: lovefood-miniapp/images/icon-log-out.png

- [ ] **Step 1: 确认图标都已下载到 images 目录**

Run: dir lovefood-miniapp\images\icon-*.png
Expected: 列出全部 16 个 icon-xxx.png 文件

---

### Task 2: 重写页面 JSON 配置

**Files:**
- Modify: lovefood-miniapp/pages/me/index/index.json

- [ ] **Step 1: 更新 JSON 配置**

将 index.json 内容替换为：

`json
{
  "navigationBarTitleText": "我的",
  "usingComponents": {}
}
`

---

### Task 3: 重写页面逻辑层 JS

**Files:**
- Modify: lovefood-miniapp/pages/me/index/index.js

- [ ] **Step 1: 替换 index.js 全部内容**

`js
const app = getApp();

Page({
  data: {
    userInfo: null,
    orderStats: {
      pending: 0,
      processing: 0,
      completed: 0
    }
  },

  onShow() {
    const userInfo = app.globalData.userInfo;
    this.setData({ userInfo });
    this.loadOrderStats();
  },

  loadOrderStats() {
    // MVP: mock data, 后续接入后端 API
    this.setData({
      orderStats: { pending: 0, processing: 0, completed: 0 }
    });
  },

  onEditProfile() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onFoodList() {
    wx.navigateTo({ url: '/pages/food/list/list' });
  },

  onTeaList() {
    wx.navigateTo({ url: '/pages/milktea/list/list' });
  },

  onOrderList(e) {
    const status = e && e.currentTarget && e.currentTarget.dataset.status;
    const url = status
      ? '/pages/tracking/list/list?status=' + status
      : '/pages/tracking/list/list';
    wx.navigateTo({ url });
  },

  onFavorites() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onMessages() {
    wx.navigateTo({ url: '/pages/messages/index/index' });
  },

  onAddress() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onPartner() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onAchievements() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onPreferences() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onFeedback() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onLogout() {
    app.globalData.token = '';
    app.globalData.userInfo = null;
    wx.removeStorageSync('token');
    wx.redirectTo({ url: '/pages/splash/splash' });
  }
});
`

---

### Task 4: 重写页面模板 WXML

**Files:**
- Modify: lovefood-miniapp/pages/me/index/index.wxml

- [ ] **Step 1: 替换 index.wxml 全部内容**

`xml
<view class="container">
  <!-- 用户信息卡片 -->
  <view class="user-card">
    <view class="user-card-top" bindtap="onEditProfile">
      <image class="user-avatar" src="{{userInfo.avatar || '/images/default-avatar.png'}}" mode="aspectFill" />
      <view class="user-info">
        <view class="user-name">{{userInfo.nickname || '用户'}}</view>
        <view class="user-role">{{userInfo.role === 'BOYFRIEND' ? '男友' : userInfo.role === 'GIRLFRIEND' ? '女友' : ''}}</view>
      </view>
      <image class="user-edit-icon" src="/images/icon-edit.png" mode="aspectFit" />
    </view>
  </view>

  <!-- 订单统计栏 -->
  <view class="stats-card">
    <view class="stats-item" bindtap="onOrderList" data-status="pending">
      <image class="stats-icon" src="/images/icon-clock.png" mode="aspectFit" />
      <view class="stats-num">{{orderStats.pending}}</view>
      <view class="stats-label">待处理</view>
    </view>
    <view class="stats-item" bindtap="onOrderList" data-status="processing">
      <image class="stats-icon" src="/images/icon-loader.png" mode="aspectFit" />
      <view class="stats-num">{{orderStats.processing}}</view>
      <view class="stats-label">进行中</view>
    </view>
    <view class="stats-item" bindtap="onOrderList" data-status="completed">
      <image class="stats-icon" src="/images/icon-check-circle.png" mode="aspectFit" />
      <view class="stats-num">{{orderStats.completed}}</view>
      <view class="stats-label">已完成</view>
    </view>
  </view>

  <!-- 功能菜单 -->
  <view class="menu-group">
    <view class="menu-item" bindtap="onFoodList">
      <image class="menu-icon" src="/images/icon-dish.png" mode="aspectFit" />
      <text class="menu-text">菜品浏览</text>
      <image class="menu-arrow" src="/images/icon-chevron-right.png" mode="aspectFit" />
    </view>
    <view class="menu-item" bindtap="onTeaList">
      <image class="menu-icon" src="/images/icon-cup.png" mode="aspectFit" />
      <text class="menu-text">奶茶浏览</text>
      <image class="menu-arrow" src="/images/icon-chevron-right.png" mode="aspectFit" />
    </view>
    <view class="menu-item" bindtap="onOrderList">
      <image class="menu-icon" src="/images/icon-receipt.png" mode="aspectFit" />
      <text class="menu-text">我的订单</text>
      <image class="menu-arrow" src="/images/icon-chevron-right.png" mode="aspectFit" />
    </view>
    <view class="menu-item" bindtap="onFavorites">
      <image class="menu-icon" src="/images/icon-heart.png" mode="aspectFit" />
      <text class="menu-text">我的收藏</text>
      <image class="menu-arrow" src="/images/icon-chevron-right.png" mode="aspectFit" />
    </view>
    <view class="menu-item" bindtap="onMessages">
      <image class="menu-icon" src="/images/icon-bell.png" mode="aspectFit" />
      <text class="menu-text">消息通知</text>
      <view class="menu-badge" wx:if="{{unreadCount > 0}}">{{unreadCount}}</view>
      <image class="menu-arrow" src="/images/icon-chevron-right.png" mode="aspectFit" />
    </view>
    <view class="menu-item" bindtap="onAddress">
      <image class="menu-icon" src="/images/icon-location.png" mode="aspectFit" />
      <text class="menu-text">收货地址</text>
      <image class="menu-arrow" src="/images/icon-chevron-right.png" mode="aspectFit" />
    </view>
    <view class="menu-item" bindtap="onPartner">
      <image class="menu-icon" src="/images/icon-users.png" mode="aspectFit" />
      <text class="menu-text">伴侣信息</text>
      <image class="menu-arrow" src="/images/icon-chevron-right.png" mode="aspectFit" />
    </view>
  </view>

  <!-- 其他设置 -->
  <view class="menu-group">
    <view class="menu-item" bindtap="onAchievements">
      <image class="menu-icon" src="/images/icon-trophy.png" mode="aspectFit" />
      <text class="menu-text">成就徽章</text>
      <image class="menu-arrow" src="/images/icon-chevron-right.png" mode="aspectFit" />
    </view>
    <view class="menu-item" bindtap="onPreferences">
      <image class="menu-icon" src="/images/icon-sliders.png" mode="aspectFit" />
      <text class="menu-text">偏好设置</text>
      <image class="menu-arrow" src="/images/icon-chevron-right.png" mode="aspectFit" />
    </view>
    <view class="menu-item" bindtap="onFeedback">
      <image class="menu-icon" src="/images/icon-help-circle.png" mode="aspectFit" />
      <text class="menu-text">意见反馈</text>
      <image class="menu-arrow" src="/images/icon-chevron-right.png" mode="aspectFit" />
    </view>
  </view>

  <!-- 退出登录 -->
  <view class="logout-btn" bindtap="onLogout">
    <image class="logout-icon" src="/images/icon-log-out.png" mode="aspectFit" />
    <text>退出登录</text>
  </view>

  <view class="version">LoveFood Agent v1.0.0</view>
</view>
`

---

### Task 5: 重写页面样式 WXSS

**Files:**
- Modify: lovefood-miniapp/pages/me/index/index.wxss

- [ ] **Step 1: 替换 index.wxss 全部内容**

`css
/* 页面容器 */
page {
  background-color: #FFF5F5;
}

.container {
  padding: 24rpx;
  padding-bottom: 60rpx;
}

/* ========== 用户信息卡片 ========== */
.user-card {
  background: linear-gradient(135deg, #FF6B81, #FF8E9E);
  border-radius: 16rpx;
  padding: 36rpx 28rpx;
  margin-bottom: 24rpx;
}

.user-card-top {
  display: flex;
  align-items: center;
}

.user-avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 255, 255, 0.5);
}

.user-info {
  margin-left: 24rpx;
  flex: 1;
}

.user-name {
  font-size: 36rpx;
  font-weight: bold;
  color: #fff;
  margin-bottom: 6rpx;
}

.user-role {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.85);
  background: rgba(255, 255, 255, 0.2);
  display: inline-block;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
}

.user-edit-icon {
  width: 36rpx;
  height: 36rpx;
  opacity: 0.8;
}

/* ========== 订单统计栏 ========== */
.stats-card {
  display: flex;
  background: #fff;
  border-radius: 16rpx;
  padding: 28rpx 0;
  margin-bottom: 24rpx;
}

.stats-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stats-icon {
  width: 40rpx;
  height: 40rpx;
  margin-bottom: 8rpx;
}

.stats-num {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  line-height: 1.2;
}

.stats-label {
  font-size: 22rpx;
  color: #999;
  margin-top: 4rpx;
}

/* ========== 功能菜单分组 ========== */
.menu-group {
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  margin-bottom: 24rpx;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  border-bottom: 1rpx solid #F5F5F5;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:active {
  background: #F9F9F9;
}

.menu-icon {
  width: 40rpx;
  height: 40rpx;
  margin-right: 20rpx;
}

.menu-text {
  flex: 1;
  font-size: 28rpx;
  color: #333;
}

.menu-badge {
  background: #FF4D4F;
  color: #fff;
  font-size: 20rpx;
  border-radius: 20rpx;
  min-width: 36rpx;
  height: 36rpx;
  line-height: 36rpx;
  text-align: center;
  padding: 0 8rpx;
  margin-right: 12rpx;
}

.menu-arrow {
  width: 28rpx;
  height: 28rpx;
  opacity: 0.4;
}

/* ========== 退出登录 ========== */
.logout-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28rpx;
  background: #fff;
  border-radius: 16rpx;
  color: #FF4D4F;
  font-size: 28rpx;
  margin-bottom: 20rpx;
}

.logout-label {
  margin-left: 12rpx;
}

.logout-icon {
  width: 36rpx;
  height: 36rpx;
  margin-right: 10rpx;
}

.logout-btn:active {
  background: #FFF1F0;
}

.version {
  text-align: center;
  color: #ccc;
  font-size: 22rpx;
  padding: 20rpx 0;
}
`

---

### Task 6: 微信开发者工具验证

- [ ] **Step 1: 在微信开发者工具中编译运行**

打开项目 → 确保编译无报错 → 切换到「我的」Tab

- [ ] **Step 2: 验证页面布局**

Expected:
- 用户卡片显示渐变粉红背景、头像、昵称、角色标签、编辑图标
- 订单统计栏显示三列（待处理/进行中/已完成），均为 0
- 功能菜单显示 7 项入口，每项有对应图标、文字、右箭头
- 其他设置显示 3 项（成就徽章、偏好设置、意见反馈）
- 退出登录按钮显示红色文字+图标
- 底部版本号

- [ ] **Step 3: 验证交互**

Expected:
- 点击「菜品浏览」→ 跳转 food/list 页面
- 点击「奶茶浏览」→ 跳转 milktea/list 页面
- 点击「我的订单」→ 跳转 tracking/list 页面
- 点击「消息通知」→ 跳转 messages/index 页面
- 点击未就绪入口（收藏/地址/伴侣/成就/偏好/反馈/编辑）→ toast "功能开发中"
- 点击「退出登录」→ 清除 token 并跳转 splash

- [ ] **Step 4: 验证视觉一致性**

Expected: 页面背景 #FFF5F5，卡片白色圆角，无 emoji 残留，图标尺寸统一。

---
