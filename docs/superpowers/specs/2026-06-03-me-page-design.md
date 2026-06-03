# LoveFood Agent「我的」页面改进设计

> 头脑风暴 → 设计 → 实现计划
> 日期：2026-06-03

---

## 一、背景

当前「我的」页面（pages/me/index）功能过于简陋：
- 仅展示用户头像/昵称/角色
- 4 个功能入口使用 emoji 图标，不够精致
- 缺少订单统计、收藏、地址管理、成就、偏好设置等常用功能

需要在保留现有架构的基础上，丰富「我的」页面功能，使用本地线性图标替代 emoji。

---

## 二、设计目标

- **图标本地化**：所有图标使用 PNG 本地文件，不再使用 emoji
- **功能完整**：覆盖用户个人信息、订单统计、常用入口、设置等完整功能
- **集中列表式布局**：一个页面滚动展示所有内容，用分组卡片区分
- **与现有架构一致**：不改动 app.json tabBar，不改动后端接口协议

---

## 三、页面布局设计

### 3.1 结构层级（自上而下）

| 区域 | 内容 | 说明 |
|------|------|------|
| **用户信息卡片** | 头像 + 昵称 + 角色标签 + 编辑按钮 | 点击头像/编辑进入个人信息编辑页 |
| **订单统计栏** | 待处理/进行中/已完成 三列数字统计 | 点击跳转对应筛选订单列表 |
| **功能菜单** | 菜品浏览 / 奶茶浏览 / 我的订单 / 我的收藏 / 消息通知 / 收货地址 / 伴侣信息 | 7 个入口，分组卡片 |
| **其他设置** | 成就徽章 / 偏好设置 / 意见反馈 | 3 个入口，分组卡片 |
| **底部区域** | 退出登录按钮 + 版本号 | 样式与现有保持一致 |

### 3.2 交互行为

| 入口 | 点击行为 |
|------|---------|
| 头像/编辑按钮 | 跳转个人信息编辑页（新增） |
| 订单统计数字 | 跳转订单列表，预筛选对应状态 |
| 菜品浏览 | 
avigateTo /pages/food/list/list |
| 奶茶浏览 | 
avigateTo /pages/milktea/list/list |
| 我的订单 | 
avigateTo /pages/tracking/list/list |
| 我的收藏 | 收藏列表页（后续实现，MVP 可先 toast 提示） |
| 消息通知 | 
avigateTo /pages/messages/index/index |
| 收货地址 | 地址管理页（后续实现，MVP 可先 toast 提示） |
| 伴侣信息 | 伴侣详情页（后续实现，MVP 可先 toast 提示） |
| 成就徽章 | 成就墙页（后续实现，MVP 可先 toast 提示） |
| 偏好设置 | 偏好设置页（后续实现，MVP 可先 toast 提示） |
| 意见反馈 | 反馈页（后续实现，MVP 可先 toast 提示） |
| 退出登录 | 清除 token → redirectTo splash |

---

## 四、图标清单

所有图标放在 lovefood-miniapp/images/ 目录下，线性风格，统一灰色 #999。

### 4.1 菜单图标（40x40 px）

| 文件名 | 用途 |
|--------|------|
| icon-dish.png | 菜品浏览 |
| icon-cup.png | 奶茶浏览 |
| icon-receipt.png | 我的订单 |
| icon-heart.png | 我的收藏 |
| icon-bell.png | 消息通知 |
| icon-location.png | 收货地址 |
| icon-users.png | 伴侣信息 |
| icon-trophy.png | 成就徽章 |
| icon-sliders.png | 偏好设置 |
| icon-help-circle.png | 意见反馈 |

### 4.2 统计/通用图标

| 文件名 | 用途 | 尺寸 |
|--------|------|------|
| icon-clock.png | 待处理订单 | 36x36 |
| icon-loader.png | 进行中订单 | 36x36 |
| icon-check-circle.png | 已完成订单 | 36x36 |
| icon-chevron-right.png | 菜单右箭头（复用） | 36x36 |
| icon-edit.png | 编辑按钮 | 32x32 |
| icon-log-out.png | 退出登录 | 36x36 |

**共 16 个图标文件。** 建议从 [Lucide Icons](https://lucide.dev) 下载 SVG 后转为 3x PNG，或从 [iconfont.cn](https://www.iconfont.cn) 下载线性 48px PNG。

---

## 五、文件变更范围

| 文件 | 变更类型 | 说明 |
|------|---------|------|
| pages/me/index/index.wxml | 重写 | 新布局结构 |
| pages/me/index/index.wxss | 重写 | 新样式 |
| pages/me/index/index.js | 修改 | 新增 data 字段和事件处理 |
| pages/me/index/index.json | 修改 | navigationBarTitleText |
| images/icon-*.png | 新增 | 16 个图标文件 |

---

## 六、MVP 分阶段策略

### MVP 第一期（本迭代）
- 用户信息卡片改造（加编辑入口）
- 订单统计栏（数据来自 pp.globalData 或 mock）
- 菜单项全部展示，已完成页面正常跳转，未完成页面 toast 提示"功能开发中"
- 所有图标替换为本地 PNG

### 后续迭代
- 个人信息编辑页（修改昵称/头像）
- 收藏列表页
- 收货地址管理页
- 伴侣信息页
- 成就系统页
- 偏好设置页
- 意见反馈页

---

## 七、非功能要求

- 保持与现有页面一致的视觉风格（粉红色系主调 #FF6B81）
- 图标加载使用 image 组件的本地路径模式
- 不引入新的 npm 依赖
- 不影响现有 tabBar 和其他页面逻辑
- 退出登录行为保持不变
