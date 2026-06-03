# 进度页面时间线重构 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将订单进度页重构为物流式时间线视图，引入 13 个本地图标，完整展示订单状态流转

**Architecture:** 新建 `timeline-item` 组件承载单条时间线渲染；重写 `tracking/list` 页面为时间线列表布局；扩充 `order-card` 支持类型图标；所有图标统一放在 `images/` 目录

**Tech Stack:** 微信小程序原生框架（WXML + WXSS + JS）

---

## 前置：图标就绪检查

在开始任何代码工作前，确认 13 个图标文件已下载到 `lovefood-miniapp/images/` 目录。

### Task 0: 检查图标文件并就绪

- [ ] **Step 0.1: 检查 13 个图标文件是否存在**

Run: `Get-ChildItem lovefood-miniapp/images/icon-* | Select-Object Name`
Expected: 13 个 icon- 开头的 .png 文件

---

## Task 1: 创建时间线条目组件 (timeline-item)

**Files:**
- Create: `lovefood-miniapp/pages/tracking/timeline-item/timeline-item.js`
- Create: `lovefood-miniapp/pages/tracking/timeline-item/timeline-item.json`
- Create: `lovefood-miniapp/pages/tracking/timeline-item/timeline-item.wxml`
- Create: `lovefood-miniapp/pages/tracking/timeline-item/timeline-item.wxss`

- [ ] **Step 1.1: 写组件 JS 逻辑**

`pages/tracking/timeline-item/timeline-item.js`:
```js
const { ORDER_STATUS } = require('../../../utils/const.js');

const STATUS_COLORS = {
  PENDING:    { dot: '#FAAD14', line: '#E8E8E8' },
  NOTIFIED:   { dot: '#1890FF', line: '#E8E8E8' },
  PROCESSING: { dot: '#FF6B81', line: '#FF6B81' },
  FINISHED:   { dot: '#52C41A', line: '#52C41A' },
  CANCELLED:  { dot: '#999999', line: '#999999' },
  TIMEOUT:    { dot: '#FF4D4F', line: '#FF4D4F' }
};

Component({
  properties: {
    node: { type: Object, value: {} },
    isLast: { type: Boolean, value: false }
  },
  data: {
    dotColor: '#E8E8E8',
    lineColor: '#E8E8E8',
    label: '',
    isCancel: false
  },
  lifetimes: {
    attached() {
      this.updateState();
    }
  },
  observers: {
    'node.status'(val) {
      this.updateState();
    }
  },
  methods: {
    updateState() {
      var s = this.data.node || {};
      var cfg = STATUS_COLORS[s.status] || { dot: '#E8E8E8', line: '#E8E8E8' };
      var statusInfo = ORDER_STATUS[s.status] || { label: s.status || '', color: '#999' };
      this.setData({
        dotColor: s.passed ? cfg.dot : '#E8E8E8',
        lineColor: s.passed ? cfg.line : '#E8E8E8',
        label: statusInfo.label,
        isCancel: s.status === 'CANCELLED' || s.status === 'TIMEOUT'
      });
    }
  }
});
```

- [ ] **Step 1.2: 写组件 JSON**

`pages/tracking/timeline-item/timeline-item.json`:
```json
{ "component": true, "usingComponents": {} }
```

- [ ] **Step 1.3: 写组件 WXML 模板**

`pages/tracking/timeline-item/timeline-item.wxml`:
```xml
<view class="timeline-node {{node.active ? 'active' : ''}} {{isCancel ? 'cancel' : ''}}">
  <view class="node-line">
    <view class="node-dot" style="background:{{dotColor}}"></view>
    <view class="node-connector" wx:if="{{!isLast}}" style="background:{{lineColor}}"></view>
  </view>
  <view class="node-body">
    <image class="node-icon" src="/images/icon-status-{{node.status | lowercase}}.png" mode="aspectFit"></image>
    <view class="node-info">
      <text class="node-label">{{label}}</text>
      <text class="node-time" wx:if="{{node.time}}">{{node.time}}</text>
    </view>
  </view>
</view>
```

- [ ] **Step 1.4: 写组件 WXSS 样式**

`pages/tracking/timeline-item/timeline-item.wxss`:
```css
.timeline-node { display: flex; align-items: flex-start; min-height: 80rpx; }
.node-line { display: flex; flex-direction: column; align-items: center; width: 48rpx; flex-shrink: 0; }
.node-dot { width: 20rpx; height: 20rpx; border-radius: 50%; background: #E8E8E8; flex-shrink: 0; }
.node-connector { width: 4rpx; flex: 1; min-height: 40rpx; background: #E8E8E8; }
.node-body { display: flex; align-items: center; padding: 0 0 24rpx 16rpx; flex: 1; }
.node-icon { width: 36rpx; height: 36rpx; margin-right: 16rpx; opacity: 0.5; }
.timeline-node.active .node-icon { opacity: 1; }
.timeline-node.active .node-dot { box-shadow: 0 0 0 8rpx rgba(255,107,129,0.15); }
.timeline-node.active .node-label { color: #333; font-weight: 600; }
.timeline-node.cancel .node-label { color: #FF4D4F; }
.timeline-node.cancel .node-icon { opacity: 1; }
.node-label { font-size: 28rpx; color: #999; }
.node-time { font-size: 22rpx; color: #BBB; margin-top: 4rpx; }
```

---

## Task 2: 重写进度页面 WXML + JSON

**Files:**
- Modify: `lovefood-miniapp/pages/tracking/list/list.wxml`
- Modify: `lovefood-miniapp/pages/tracking/list/list.json`

- [ ] **Step 2.1: 更新页面 JSON 注册新组件**

`pages/tracking/list/list.json`:
```json
{
  "navigationBarTitleText": "订单进度",
  "usingComponents": {
    "order-card": "/components/order-card/order-card",
    "status-tag": "/components/status-tag/status-tag",
    "empty-state": "/components/empty-state/empty-state",
    "loading": "/components/loading/loading",
    "timeline-item": "./timeline-item/timeline-item"
  }
}
```

- [ ] **Step 2.2: 重写 WXML 为时间线布局**

`pages/tracking/list/list.wxml`:
```xml
<view class="container">
  <scroll-view class="tab-scroll" scroll-x>
    <view class="tab-item {{currentTab===item.key?'active':''}}"
          wx:for="{{tabs}}" wx:key="key"
          bindtap="onTabTap" data-tab="{{item.key}}">
      {{item.label}}
    </view>
  </scroll-view>

  <loading wx:if="{{loading}}"></loading>

  <empty-state wx:if="{{!loading && orders.length === 0}}"
    text="暂无订单"
    image="/images/icon-empty-order.png"
    showBtn
    bind:action="onRefresh">
  </empty-state>

  <block wx:else>
    <view class="timeline-card" wx:for="{{orders}}" wx:key="id" bindtap="onOrderTap" data-id="{{item.id}}">
      <view class="tc-header">
        <image class="tc-type-icon" src="{{item.typeIcon}}" mode="aspectFit"></image>
        <view class="tc-title-wrap">
          <text class="tc-title">{{item.title}}</text>
          <text class="tc-no">#{{item.orderNo}}</text>
        </view>
        <status-tag status="{{item.status}}" />
      </view>
      <view class="tc-timeline">
        <timeline-item
          wx:for="{{item.timeline}}"
          wx:for-item="node"
          wx:key="status"
          node="{{node}}"
          isLast="{{index === item.timeline.length - 1}}"
        />
      </view>
    </view>
  </block>
</view>
```

---

## Task 3: 改写进度页面 JS 逻辑

**Files:**
- Modify: `lovefood-miniapp/pages/tracking/list/list.js`

- [ ] **Step 3.1: 完整重写 JS 逻辑**

`pages/tracking/list/list.js`:
```js
var request = require('../../../utils/request.js');
var get = request.get;

var ALL_STATUSES = ['PENDING', 'NOTIFIED', 'PROCESSING', 'FINISHED'];

var TYPE_ICONS = {
  FOOD:     '/images/icon-type-food.png',
  MILK_TEA: '/images/icon-type-milktea.png',
  SNACK:    '/images/icon-type-snack.png',
  FRUIT:    '/images/icon-type-fruit.png',
  GIFT:     '/images/icon-type-gift.png',
  OTHER:    '/images/icon-type-other.png'
};

function formatTimeline(order) {
  var currentStatus = order.status;
  var isTerminal = currentStatus === 'CANCELLED' || currentStatus === 'TIMEOUT';
  var statusLogs = order.statusLogs || [];
  var logMap = {};
  statusLogs.forEach(function(log) { logMap[log.status] = log; });

  var statusList = isTerminal ? ALL_STATUSES.concat([currentStatus]) : ALL_STATUSES;
  var passed = true;
  var timeline = [];

  for (var i = 0; i < statusList.length; i++) {
    var s = statusList[i];
    var log = logMap[s];
    var active = !!log;
    var alreadyPassed = log ? (s !== currentStatus || isTerminal) : false;

    timeline.push({
      status: s,
      time: log ? log.createdAt.slice(11, 16) : null,
      active: active,
      passed: alreadyPassed
    });
  }

  return {
    typeIcon: TYPE_ICONS[order.type] || TYPE_ICONS.OTHER,
    timeline: timeline
  };
}

Page({
  data: {
    orders: [],
    currentTab: 'all',
    tabs: [
      { key: 'all', label: '全部' },
      { key: 'PENDING', label: '待处理' },
      { key: 'PROCESSING', label: '处理中' },
      { key: 'FINISHED', label: '已完成' }
    ],
    current: 1,
    noMore: false,
    loading: false
  },

  onShow: function() {
    this.setData({ orders: [], current: 1, noMore: false });
    this.loadOrders();
  },

  loadOrders: async function() {
    if (this.data.loading || this.data.noMore) return;
    this.setData({ loading: true });
    try {
      var params = { current: this.data.current, size: 10 };
      if (this.data.currentTab !== 'all') params.status = this.data.currentTab;
      var data = await get('/api/orders', params);
      var raw = this.data.current === 1 ? data.records : this.data.orders.concat(data.records);
      var orders = raw.map(function(order) {
        var fmt = formatTimeline(order);
        return Object.assign({}, order, fmt);
      });
      this.setData({
        orders: orders,
        noMore: this.data.current >= data.pages || data.records.length < 10,
        loading: false
      });
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  onTabTap: function(e) {
    var tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab, orders: [], current: 1, noMore: false });
    this.loadOrders();
  },

  onReachBottom: function() {
    if (!this.data.noMore) {
      this.setData({ current: this.data.current + 1 });
      this.loadOrders();
    }
  },

  onOrderTap: function(e) {
    var id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/order/detail/detail?id=' + id });
  },

  onRefresh: function() {
    this.setData({ orders: [], current: 1, noMore: false });
    this.loadOrders();
  }
});
```

---

## Task 4: 重写进度页面 WXSS 样式

**Files:**
- Modify: `lovefood-miniapp/pages/tracking/list/list.wxss`

- [ ] **Step 4.1: 替换为时间线卡片样式**

`pages/tracking/list/list.wxss`:
```css
.container { padding: 20rpx 24rpx; }
.tab-scroll { white-space: nowrap; padding: 6rpx 0 20rpx; }
.tab-item { display: inline-block; margin-right: 16rpx; padding: 12rpx 28rpx; border-radius: 30rpx; background: #fff; font-size: 26rpx; color: #666; }
.tab-item.active { background: #FF6B81; color: #fff; }
.timeline-card { background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; box-shadow: 0 2rpx 12rpx rgba(255,107,129,0.08); }
.tc-header { display: flex; align-items: center; margin-bottom: 20rpx; padding-bottom: 20rpx; border-bottom: 1rpx solid #F5F5F5; }
.tc-type-icon { width: 44rpx; height: 44rpx; margin-right: 16rpx; flex-shrink: 0; }
.tc-title-wrap { flex: 1; }
.tc-title { font-size: 30rpx; font-weight: 600; color: #333; display: block; margin-bottom: 4rpx; }
.tc-no { font-size: 22rpx; color: #BBB; }
.tc-timeline { padding-left: 4rpx; }
```

---

## Task 5: 更新 empty-state 组件支持自定义图片

**Files:**
- Modify: `lovefood-miniapp/components/empty-state/empty-state.wxml`
- Modify: `lovefood-miniapp/components/empty-state/empty-state.js`
- Modify: `lovefood-miniapp/components/empty-state/empty-state.wxss`

- [ ] **Step 5.1: 更新 WXML 支持 image 属性**

`components/empty-state/empty-state.wxml`:
```xml
<view class="empty-state">
  <image wx:if="{{image}}" class="empty-image" src="{{image}}" mode="aspectFit"></image>
  <text wx:else class="empty-icon">📭</text>
  <text class="empty-text">{{text}}</text>
  <button wx:if="{{showBtn}}" class="empty-btn" bindtap="onAction">{{btnText || '刷新'}}</button>
</view>
```

- [ ] **Step 5.2: 更新 JS 添加 image 属性**

`components/empty-state/empty-state.js`:
```js
Component({
  properties: {
    text: { type: String, value: '暂无数据' },
    image: { type: String, value: '' },
    showBtn: { type: Boolean, value: false },
    btnText: { type: String, value: '刷新' }
  },
  methods: {
    onAction: function() { this.triggerEvent('action'); }
  }
});
```

- [ ] **Step 5.3: 更新 WXSS 追加图片样式**

在 `components/empty-state/empty-state.wxss` 文件末尾追加：
```css
.empty-image { width: 240rpx; height: 240rpx; margin-bottom: 24rpx; opacity: 0.6; }
```

---

## Task 6: 更新 const.js 导出图标路径映射

**Files:**
- Modify: `lovefood-miniapp/utils/const.js`

- [ ] **Step 6.1: 在 module.exports 对象内追加 TYPE_ICON_PATHS 和 STATUS_ICON_PATHS**

在现有 `module.exports` 对象内追加两个新字段：
```js
TYPE_ICON_PATHS: {
  FOOD:     '/images/icon-type-food.png',
  MILK_TEA: '/images/icon-type-milktea.png',
  SNACK:    '/images/icon-type-snack.png',
  FRUIT:    '/images/icon-type-fruit.png',
  GIFT:     '/images/icon-type-gift.png',
  OTHER:    '/images/icon-type-other.png'
},
STATUS_ICON_PATHS: {
  PENDING:    '/images/icon-status-pending.png',
  NOTIFIED:   '/images/icon-status-notified.png',
  PROCESSING: '/images/icon-status-processing.png',
  FINISHED:   '/images/icon-status-finished.png',
  CANCELLED:  '/images/icon-status-cancelled.png',
  TIMEOUT:    '/images/icon-status-timeout.png'
}
```

---

## Task 7: 更新 order-card 组件支持类型图标

**Files:**
- Modify: `lovefood-miniapp/components/order-card/order-card.js`
- Modify: `lovefood-miniapp/components/order-card/order-card.wxml`
- Modify: `lovefood-miniapp/components/order-card/order-card.wxss`

- [ ] **Step 7.1: 更新 order-card JS 添加类型图标逻辑**

`components/order-card/order-card.js`:
```js
var TYPE_ICON_PATHS = require('../../utils/const.js').TYPE_ICON_PATHS;
Component({
  properties: { order: { type: Object, value: {} } },
  data: { typeIcon: '' },
  lifetimes: {
    attached: function() { this.updateIcon(); }
  },
  observers: {
    'order.type': function(val) { this.updateIcon(); }
  },
  methods: {
    updateIcon: function() {
      var order = this.data.order || {};
      this.setData({
        typeIcon: TYPE_ICON_PATHS[order.type] || TYPE_ICON_PATHS.OTHER
      });
    },
    onTap: function() {
      wx.navigateTo({ url: '/pages/order/detail/detail?id=' + this.data.order.id });
    }
  }
});
```

- [ ] **Step 7.2: 更新 WXML 增加类型图标**

`components/order-card/order-card.wxml`:
```xml
<view class="order-card" bindtap="onTap">
  <view class="order-hd">
    <view class="order-hd-left">
      <image class="order-type-icon" src="{{typeIcon}}" mode="aspectFit"></image>
      <text class="order-title">{{order.title}}</text>
    </view>
    <status-tag status="{{order.status}}" />
  </view>
  <view class="order-bd">
    <text class="order-type">{{order.typeLabel || order.type}}</text>
    <text class="order-no">#{{order.orderNo}}</text>
  </view>
  <view class="order-time">{{order.createdAt}}</view>
</view>
```

- [ ] **Step 7.3: 更新 WXSS**

`components/order-card/order-card.wxss`:
```css
.order-card { background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; box-shadow: 0 2rpx 12rpx rgba(255,107,129,0.08); }
.order-hd { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12rpx; }
.order-hd-left { display: flex; align-items: center; flex: 1; }
.order-type-icon { width: 40rpx; height: 40rpx; margin-right: 12rpx; flex-shrink: 0; }
.order-title { font-size: 30rpx; font-weight: 600; color: #333; }
.order-bd { display: flex; align-items: center; gap: 16rpx; margin-bottom: 8rpx; }
.order-type { font-size: 24rpx; color: #FF6B81; }
.order-no { font-size: 22rpx; color: #999; }
.order-time { font-size: 22rpx; color: #999; }
```

---

## Task 8: 最终验证

- [ ] **Step 8.1: 检查所有新文件已创建**

Run: `Get-ChildItem -Recurse -File lovefood-miniapp/pages/tracking/`
Expected: timeline-item 目录下有 4 个文件

- [ ] **Step 8.2: 验证 const.js 导出完整性**

Run: `node -e "var c = require('./lovefood-miniapp/utils/const.js'); console.log(Object.keys(c).join(', '))"`
Expected: 输出包含 TYPE_ICON_PATHS, STATUS_ICON_PATHS

- [ ] **Step 8.3: 确认图标路径引用正确**

检查: list.wxml 引用 `/images/icon-empty-order.png`，list.js 引用所有 `/images/icon-type-*.png`，timeline-item.wxml 引用 `/images/icon-status-*.png`

- [ ] **Step 8.4: 在微信开发者工具中预览验证**

打开项目 → 切换"进度"Tab → 验证时间线渲染、状态颜色、图标显示、Tab 切换、空状态

---

## Task 9: 提交

- [ ] **Step 9.1: 提交全部变更**

`git add lovefood-miniapp/pages/tracking/ lovefood-miniapp/components/ lovefood-miniapp/utils/const.js`
`git commit -m "feat(tracking): 重构进度页为物流式时间线视图，引入13个本地图标"`
