# 进度页面（Tracking）时间线重构 & 图标系统 设计文档

> 日期：2026-06-03
> 状态：已确认

---

## 一、概述

将当前简陋的订单进度页（pages/tracking/list）重构为**物流式时间线**视图，并建立完整的本地图标系统。用户可直观查看每个订单的状态流转过程。

---

## 二、图标清单

所有图标统一放在 lovefood-miniapp/images/，格式 .png，线性描边风格，与粉色主题 #FF6B81 搭配。

### 2.1 状态节点图标（6 个）

| 文件名 | 状态 | 用途 |
|--------|------|------|
| icon-status-pending.png | 待处理 | 时间线起点 — 沙漏造型 |
| icon-status-notified.png | 已通知 | 已推送通知 — 铃铛造型 |
| icon-status-processing.png | 处理中 | 正在执行 — 齿轮造型 |
| icon-status-finished.png | 已完成 | 正常终态 — 对勾 ✓ |
| icon-status-cancelled.png | 已取消 | 取消终态 — 叉号 ✕ |
| icon-status-timeout.png | 超时关闭 | 超时终态 — 感叹号 ⚠ |

### 2.2 订单类型图标（6 个）

| 文件名 | 类型 | 用途 |
|--------|------|------|
| icon-type-food.png | FOOD 菜品 | 刀叉造型 |
| icon-type-milktea.png | MILK_TEA 奶茶 | 奶茶杯造型 |
| icon-type-snack.png | SNACK 零食 | 包装袋造型 |
| icon-type-fruit.png | FRUIT 水果 | 苹果造型 |
| icon-type-gift.png | GIFT 礼物 | 礼盒造型 |
| icon-type-other.png | OTHER 其他 | 三点造型 |

### 2.3 空状态插图（1 个）

| 文件名 | 用途 |
|--------|------|
| icon-empty-order.png | "暂无订单"空状态 |

---

## 三、时间线页面布局

### 3.1 顶部 Tab 切换栏

保留现有 4 个 tab：全部 / 待处理 / 处理中 / 已完成（与现有一致，只是 UI 增强）

### 3.2 订单时间线卡片

每个订单卡片改为**时间线条目**，结构如下：

`
┌─────────────────────────────────────┐
│  ● ── [订单类型图标] 菜品订单         │
│  │    #20260603001                   │
│  ● ── 已通知  (2026-06-03 10:30)    │
│  │                                   │
│  ● ── 处理中  (2026-06-03 10:35)    │
│  │                                   │
│  ○ ── 已完成  (等待中...)            │
│  ○                                   │
│  ○ ── 待处理  (灰色)                 │
│  ○ ── 已通知  (灰色)                 │
└─────────────────────────────────────┘
`

- **已完成节点**：图标 + 绿色圆点 + 实线连接
- **当前节点**：图标 + 粉色圆点 + 脉冲动画 + 虚线连接（到下一节点）
- **未到达节点**：图标 + 灰色圆点 + 虚线连接
- **终止节点**（取消/超时）：红色圆点 + 红色文字

### 3.3 图标颜色映射

| 状态 | 圆点颜色 | 线条颜色 |
|------|----------|----------|
| PENDING | #FAAD14 黄 | #E8E8E8 灰 |
| NOTIFIED | #1890FF 蓝 | #E8E8E8 灰 |
| PROCESSING | #FF6B81 粉（脉冲） | #FF6B81 粉虚线 |
| FINISHED | #52C41A 绿 | #52C41A 绿 |
| CANCELLED | #999999 灰 | #999999 灰 |
| TIMEOUT | #FF4D4F 红 | #FF4D4F 红 |

---

## 四、文件变更范围

| 操作 | 文件 | 说明 |
|------|------|------|
| **新增** | images/icon-status-*.png × 6 | 状态节点图标 |
| **新增** | images/icon-type-*.png × 6 | 订单类型图标 |
| **新增** | images/icon-empty-order.png | 空状态插画 |
| **新建** | pages/tracking/timeline-item/ | 时间线条目组件（js/json/wxml/wxss） |
| **重写** | pages/tracking/list/list.wxml | 时间线布局 |
| **重写** | pages/tracking/list/list.wxss | 时间线样式 |
| **修改** | pages/tracking/list/list.js | 数据格式化（时间戳→时间线节点） |
| **修改** | pages/tracking/list/list.json | 引用新组件 |
| **修改** | components/order-card/ | 增加类型图标支持 |

---

## 五、数据模型

### 5.1 订单数据结构（后端返回）

`js
{
  id: 1,
  orderNo: "20260603001",
  title: "想喝杨枝甘露",
  type: "MILK_TEA",        // FOOD | MILK_TEA | SNACK | FRUIT | GIFT | OTHER
  status: "PROCESSING",    // 当前状态
  createdAt: "2026-06-03 10:00",
  // 状态流转日志（后端返回）
  statusLogs: [
    { status: "PENDING",   createdAt: "2026-06-03 10:00" },
    { status: "NOTIFIED",  createdAt: "2026-06-03 10:30" },
    { status: "PROCESSING", createdAt: "2026-06-03 10:35" }
  ]
}
`

### 5.2 前端时间线节点格式化

`js
// 将订单数据转为时间线节点列表
timeline: [
  { status: "PENDING",    label: "待处理", icon: "icon-status-pending",   time: "10:00", active: true,  passed: true },
  { status: "NOTIFIED",   label: "已通知", icon: "icon-status-notified",  time: "10:30", active: true,  passed: true },
  { status: "PROCESSING", label: "处理中", icon: "icon-status-processing", time: "10:35", active: true,  passed: false },
  { status: "FINISHED",   label: "已完成", icon: "icon-status-finished",  time: null,    active: false, passed: false }
]
`

### 5.3 类型图标映射

`js
const TYPE_ICONS = {
  FOOD:     'icon-type-food',
  MILK_TEA: 'icon-type-milktea',
  SNACK:    'icon-type-snack',
  FRUIT:    'icon-type-fruit',
  GIFT:     'icon-type-gift',
  OTHER:    'icon-type-other'
};
`

---

## 六、边界情况

- **无状态日志**：fallback 为仅显示当前状态节点
- **全部节点已完成**：所有节点绿色实线 + 对勾图标高亮
- **终止状态**：取消/超时节点红色显示，后续节点不渲染
- **空列表**：显示 icon-empty-order.png 空状态
- **加载中**：使用现有 loading 组件
- **图标加载失败**：fallback 到 emoji（已在 const.js 中定义状态颜色）

---

## 七、接受标准

1. 进度页以时间线形式展示每个订单的状态流转
2. 13 个图标正确引用，视觉效果与粉色主题协调
3. Tab 切换（全部/待处理/处理中/已完成）正常工作
4. 空状态、加载状态正确处理
5. 图标加载失败时有 emoji 兜底
