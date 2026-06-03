# 首页优化设计文档

> 日期：2026-06-03
> 基于：2026-06-03-homepage-redesign.md

---

## 一、优化目标

在现有社交动态风首页基础上，全面打磨视觉体验、交互体验和容错能力。

## 二、优化清单

### 1. 骨架屏加载
- 用 CSS 骨架屏替换 <loading> 转圈组件
- 骨架屏布局与实际页面结构一一对应：搜索栏 → 情侣卡片 → 快捷宫格 → 推荐区域 → 动态列表
- 骨架屏使用 CSS @keyframes shimmer 动画（浅灰底色 + 流光扫过）
- 数据加载完成后淡入切换为真实内容

### 2. 下拉刷新
- 在 home.json 中启用 enablePullDownRefresh: true
- onPullDownRefresh 中重新调用 loadHomeData()
- 加载完成后 wx.stopPullDownRefresh()

### 3. 空状态插画引导
- 无数据时展示 illust-empty-wish.png 插画
- 文字引导："还没有心愿，去许个愿吧～"
- 行动按钮："去许愿" → 跳转 /pages/wish/create/create

### 4. 错误重试
- 接口失败时不再静默，显示错误提示
- 展示错误插画 + "网络开小差了" + [重试] 按钮
- 新增 loadError 状态字段

### 5. Bug 修复
- AI 气泡图标：icon-ai-avatar → icon-emoji-sparkle
- 兜底区域补充 hotTeas 展示（用 tea-card）
- CSS 清理：.section-title 重复 display:flex 属性

## 三、涉及文件

| 文件 | 改动 |
|------|------|
| pages/home/home.json | 开启 enablePullDownRefresh |
| pages/home/home.js | 新增 loadError、骨架屏切换、onPullDownRefresh、onRetry |
| pages/home/home.wxml | 骨架屏结构、空状态插画、错误状态、hotTeas 展示 |
| pages/home/home.wxss | 骨架屏 shimmer 动画、空状态/错误状态样式 |
