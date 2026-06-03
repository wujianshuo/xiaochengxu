# 许愿页面完整设计规格书

> 基于 LoveFood Agent MVP，聚焦「许愿」Tab 页面从骨架到完整体验的升级
> 日期：2026-06-03

---

## 一、背景与目标

### 当前状态
许愿页面（pages/wish/create/create）仅有基础表单：类型选择（文本按钮）+ 标题输入 + 描述 + 备注 + 提交按钮。功能可用但体验单薄。

### 目标
打造一个「可爱浪漫风」的完整许愿体验页面，包含：
- 视觉丰富的类型选择（图标替代纯文字）
- 顶部 banner 插画营造氛围
- 历史心愿列表（女友可以看到自己许过的愿望）
- 许愿成功的动画反馈
- 空状态优雅提示

---

## 二、页面结构

### 2.1 整体布局（自上而下）
`
┌─────────────────────────────┐
│      顶部 Banner 插画        │  banner-wish-hero.png (600×300)
│    "告诉男朋友你想吃什么~"    │  引导文案
├─────────────────────────────┤
│    📝 心愿类型               │  标题
│  [🍳][🧋][🍿][🍓][🎁][✨]   │  6 个类型图标，支持选中态切换
├─────────────────────────────┤
│  ✨ 新建心愿 ─────────────── │  折叠/展开区
│  [标题输入]                  │  带 ❤ 前置装饰
│  [描述输入]                  │
│  [备注输入]                  │
│  [💝 发送心愿]              │  带图标按钮
├─────────────────────────────┤
│  📋 我的心愿                 │  历史列表标题
│  ┌─────────────────────┐    │
│  │ 🍳 红烧排骨  已完成   │    │  心愿卡片（复用 order-card 组件）
│  │ 🧋 杨枝甘露  处理中   │    │
│  │ 🎁 小惊喜    待处理   │    │
│  └─────────────────────┘    │
│  [空状态插画]（无数据时）     │  illust-empty-wish.png
└─────────────────────────────┘
`

### 2.2 页面状态
| 状态 | 展示内容 |
|------|----------|
| 加载中 | loading 组件 |
| 有数据 | banner + 类型选择 + 快捷表单 + 历史列表 |
| 空列表 | banner + 类型选择 + 快捷表单 + 空状态插画 |
| 提交中 | 按钮 loading 态 |
| 提交成功 | toast + 刷新列表，新心愿出现在顶部 |
| 提交失败 | toast 错误提示 |

---

## 三、图标清单（18 个本地 PNG）

### 3.1 类型图标（12 个）
| 图标 | 文件路径 |
|------|----------|
| 菜品 | images/icon-type-food.png |
| 菜品-选中 | images/icon-type-food-active.png |
| 奶茶 | images/icon-type-milktea.png |
| 奶茶-选中 | images/icon-type-milktea-active.png |
| 零食 | images/icon-type-snack.png |
| 零食-选中 | images/icon-type-snack-active.png |
| 水果 | images/icon-type-fruit.png |
| 水果-选中 | images/icon-type-fruit-active.png |
| 礼物 | images/icon-type-gift.png |
| 礼物-选中 | images/icon-type-gift-active.png |
| 其他 | images/icon-type-other.png |
| 其他-选中 | images/icon-type-other-active.png |

### 3.2 装饰插图（3 个）
| 插图 | 文件路径 |
|------|----------|
| 顶部 Banner | images/banner-wish-hero.png |
| 空状态 | images/illust-empty-wish.png |
| 成功反馈 | images/illust-success.png |

### 3.3 按钮与点缀（3 个）
| 图标 | 文件路径 |
|------|----------|
| 发送按钮 | images/icon-send-wish.png |
| 爱心圆点 | images/icon-dot-heart.png |
| 闪光装饰 | images/icon-emoji-sparkle.png |

---

## 四、数据结构

### 4.1 类型枚举（更新 const.js）
`js
ORDER_TYPES: [
  { value: 'FOOD',  label: '菜品', icon: 'icon-type-food', iconActive: 'icon-type-food-active' },
  { value: 'MILK_TEA', label: '奶茶', icon: 'icon-type-milktea', iconActive: 'icon-type-milktea-active' },
  { value: 'SNACK', label: '零食', icon: 'icon-type-snack', iconActive: 'icon-type-snack-active' },
  { value: 'FRUIT', label: '水果', icon: 'icon-type-fruit', iconActive: 'icon-type-fruit-active' },
  { value: 'GIFT',  label: '礼物', icon: 'icon-type-gift', iconActive: 'icon-type-gift-active' },
  { value: 'OTHER', label: '其他', icon: 'icon-type-other', iconActive: 'icon-type-other-active' }
]
`

### 4.2 页面 data
`js
data: {
  types: C.ORDER_TYPES,
  currentType: 'FOOD',
  title: '',
  content: '',
  remark: '',
  submitting: false,
  loading: true,
  showForm: false,          // 表单折叠/展开
  wishList: [],             // 历史心愿列表
  wishListTotal: 0
}
`

---

## 五、交互行为

### 5.1 类型选择
- 点击类型图标切换 currentType
- 选中态显示彩色填充版图标 + 缩放动效
- 非选中态显示线框版图标

### 5.2 新建心愿表单
- 默认折叠，点击「✨ 新建心愿」展开
- 标题必填，最长 30 字
- 描述选填，最长 200 字
- 备注选填，最长 50 字
- 提交按钮带 loading 态

### 5.3 提交成功
- Toast "许愿成功！💝"
- 自动收起表单，清空输入
- 刷新历史列表，新心愿排第一
- 可显示成功插画 illust-success.png

### 5.4 历史心愿列表
- 按时间倒序
- 复用 order-card 组件
- 点击跳转订单详情
- 上拉加载更多
- 无数据时显示空状态

---

## 六、样式规范

- 主题色：#FF6B81（恋爱粉）
- 背景色：#FFF5F5
- 卡片色：#FFFFFF，圆角 16rpx
- 文字色：标题 #333，正文 #666，辅助 #999
- 图标尺寸：类型 80rpx，按钮 48rpx，装饰 24-32rpx
- Banner 宽度 100%，高度自适应

---

## 七、API 依赖

| 接口 | 用途 | 已有？ |
|------|------|--------|
| POST /api/orders | 创建心愿 | ✅ |
| GET /api/orders | 心愿列表（按当前用户） | ✅ |

---

## 八、文件变更清单

| 操作 | 文件 |
|------|------|
| 新增 | images/icon-type-*.png × 12 |
| 新增 | images/banner-wish-hero.png |
| 新增 | images/illust-empty-wish.png |
| 新增 | images/illust-success.png |
| 新增 | images/icon-send-wish.png |
| 新增 | images/icon-dot-heart.png |
| 新增 | images/icon-emoji-sparkle.png |
| 修改 | lovefood-miniapp/utils/const.js |
| 修改 | lovefood-miniapp/pages/wish/create/create.wxml |
| 修改 | lovefood-miniapp/pages/wish/create/create.js |
| 修改 | lovefood-miniapp/pages/wish/create/create.wxss |
