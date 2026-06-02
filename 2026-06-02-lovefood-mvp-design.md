# LoveFood Agent MVP 设计文档

> 基于 V1.0 规格说明书 + Figma 原型，聚焦微信小程序 MVP 闭环
> 日期：2026-06-02

---

## 一、项目概述

**项目名称：** LoveFood Agent（恋爱点餐助手）

**定位：** 面向情侣场景的智能心愿下单平台。女友通过微信小程序提交"想吃什么/喝什么/买什么"，系统 AI 分析需求后生成方案并通知男友执行，形成完整闭环。

**MVP 目标：** 微信小程序前端 + Spring Boot 后端，跑通「许愿 → AI 分析 → 通知男友 → 执行完成」核心流程。

---

## 二、技术架构

### 整体架构图

`
┌─────────────────────────────────────────────────────────┐
│                    微信小程序 (原生)                       │
│  pages/   home  wish  recommend  tracking  messages  me │
│  components/  food-card  tea-card  order-row  status-tag│
│  utils/    request  auth  cache  const                  │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTPS + JWT
┌──────────────────────┴──────────────────────────────────┐
│              Spring Boot 3 模块化单体                     │
│                                                          │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐           │
│  │ common │ │  auth  │ │  user  │ │  food  │           │
│  │ 公共类  │ │ JWT认证 │ │ 用户模块│ │ 菜品模块│           │
│  └────────┘ └────────┘ └────────┘ └────────┘           │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐           │
│  │milk-tea│ │ order  │ │   ai   │ │ notify │           │
│  │ 奶茶模块│ │ 订单模块│ │ AI分析 │ │ 通知模块│           │
│  └────────┘ └────────┘ └────────┘ └────────┘           │
│  ┌────────┐ ┌────────┐ ┌──────────────┐                │
│  │achievmnt│ │  file  │ │infrastructure│                │
│  │ 成就系统│ │ 文件上传│ │ 基础设施     │                │
│  └────────┘ └────────┘ └──────────────┘                │
└──────────────────────┬──────────────────────────────────┘
                       │
┌──────────────────────┴──────────────────────────────────┐
│  MySQL 8  │  Redis  │  RabbitMQ  │  MinIO (文件)        │
└─────────────────────────────────────────────────────────┘
`

### 技术选型

| 项 | 选型 | 理由 |
|---|---|---|
| 小程序框架 | 微信原生 + 自定义组件 | 无额外学习成本，包体积小 |
| 后端框架 | Spring Boot 3 + MyBatis Plus | 与规格书一致，快速 CRUD |
| 认证 | 微信登录 code → openid → JWT | 小程序标准流程 |
| AI Provider | 统一 AIProvider 接口，MVP 先接入 OpenAI | 后续按降级链扩展 Gemini/DeepSeek |
| 消息推送 | RabbitMQ + 微信订阅消息 | 订单状态变更实时通知 |
| 文件存储 | MinIO 直传 | 预签名 URL，避免后端转发流量 |
| 缓存 | Redis | 热门菜品、热门奶茶、订单详情缓存 |

---

## 三、数据库设计（MVP 7 张核心表）

### 3.1 user（用户表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT PK | 主键 |
| openid | VARCHAR(64) UNIQUE | 微信 openid |
| nickname | VARCHAR(64) | 昵称 |
| avatar | VARCHAR(512) | 头像 URL |
| gender | TINYINT | 0未知/1男/2女 |
| role | VARCHAR(20) | GIRLFRIEND / BOYFRIEND |
| created_at | DATETIME | 注册时间 |

### 3.2 food_category（菜品分类表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT PK | 主键 |
| name | VARCHAR(32) | 分类名（中餐/西餐/日料/小吃等） |
| icon | VARCHAR(64) | 图标 emoji |
| sort_order | INT | 排序 |

### 3.3 food（菜品表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT PK | 主键 |
| category_id | BIGINT FK | 分类ID |
| name | VARCHAR(64) | 菜名 |
| image | VARCHAR(512) | 图片 URL |
| calories | INT | 热量(kcal) |
| difficulty | TINYINT | 难度(1-5) |
| cook_time | INT | 制作时间(分钟) |
| favorite_count | INT DEFAULT 0 | 收藏数 |
| created_at | DATETIME | 创建时间 |

### 3.4 milk_tea_brand（奶茶品牌表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT PK | 主键 |
| name | VARCHAR(32) | 品牌名 |
| logo | VARCHAR(512) | Logo URL |

### 3.5 milk_tea（奶茶表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT PK | 主键 |
| brand_id | BIGINT FK | 品牌ID |
| name | VARCHAR(64) | 产品名 |
| image | VARCHAR(512) | 图片 URL |
| sweetness | VARCHAR(16) | 推荐甜度 |
| ice_level | VARCHAR(16) | 推荐冰度 |
| price | DECIMAL(10,2) | 参考价格 |
| favorite_count | INT DEFAULT 0 | 收藏数 |

### 3.6 wish_order（心愿订单表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT PK | 主键 |
| user_id | BIGINT FK | 许愿人（女友） |
| boyfriend_id | BIGINT FK | 执行人（男友） |
| type | VARCHAR(20) | FOOD/MILK_TEA/SNACK/FRUIT/GIFT/OTHER |
| priority | VARCHAR(10) | LOW/MEDIUM/HIGH/URGENT |
| status | VARCHAR(20) | PENDING/NOTIFIED/PROCESSING/FINISHED/TIMEOUT/CANCELLED |
| content | VARCHAR(512) | 心愿内容描述 |
| method | VARCHAR(20) | COOK/ORDER/BUY/SURPRISE |
| created_at | DATETIME | 创建时间 |
| finished_at | DATETIME | 完成时间 |

状态流转：PENDING → NOTIFIED → PROCESSING → FINISHED
异常：→ TIMEOUT / → CANCELLED
规则：FINISHED 不可修改，TIMEOUT 不可恢复，禁止逆向流转

### 3.7 ai_result（AI 分析结果表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT PK | 主键 |
| order_id | BIGINT FK | 关联订单 |
| analysis_text | TEXT | AI 分析完整文本 |
| recipe_materials | TEXT | 食材清单(JSON) |
| recipe_steps | TEXT | 制作步骤(JSON) |
| recommendations | TEXT | 推荐方案(JSON) |
| created_at | DATETIME | 生成时间 |

### 3.8 notify_log（通知日志表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT PK | 主键 |
| order_id | BIGINT FK | 关联订单 |
| receiver_id | BIGINT FK | 接收人 |
| type | VARCHAR(20) | CREATED/REMIND/COMPLETED/TIMEOUT |
| is_read | TINYINT DEFAULT 0 | 是否已读 |
| created_at | DATETIME | 通知时间 |

---

## 四、API 接口设计

### 认证模块

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/login | 微信登录 |
| GET | /api/auth/me | 当前用户信息 |

### 菜品模块

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/foods | 菜品列表（分页、分类、搜索） |
| GET | /api/foods/hot | 热门菜品 |
| GET | /api/foods/{id} | 菜品详情 |
| GET | /api/foods/categories | 全部分类 |

### 奶茶模块

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/milk-teas | 奶茶列表（分页、品牌、搜索） |
| GET | /api/milk-teas/hot | 热门奶茶 |
| GET | /api/milk-teas/{id} | 奶茶详情 |
| GET | /api/milk-teas/brands | 全部品牌 |

### 心愿订单模块

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/orders | 创建心愿 |
| GET | /api/orders | 订单列表 |
| GET | /api/orders/{id} | 订单详情 |
| PUT | /api/orders/{id}/status | 更新状态 |
| GET | /api/orders/{id}/ai-result | AI 分析结果 |

### AI 模块

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/ai/analyze | 触发 AI 分析 |
| POST | /api/ai/chat | AI 对话推荐 |

### 通知模块

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/notifications | 通知列表 |
| GET | /api/notifications/unread-count | 未读数 |
| PUT | /api/notifications/{id}/read | 标记已读 |

### 首页聚合

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/home | 首页聚合数据 |

### 统一返回格式

`json
{ "code": 200, "message": "success", "data": {} }
`

分页：
`json
{ "code": 200, "message": "success", "data": { "total": 100, "current": 1, "size": 10, "pages": 10, "records": [] } }
`

---

## 五、小程序页面结构

### 页面路由

**TabBar（5 个）：**
| Tab | 页面 | 路径 |
|-----|------|------|
| 🏠 首页 | home | /pages/home/home |
| 🎂 许愿 | wish-create | /pages/wish/wish-create |
| 🤖 推荐 | ai-chat | /pages/ai/ai-chat |
| 📦 进度 | tracking-list | /pages/tracking/tracking-list |
| 👤 我的 | me | /pages/me/me |

**非 Tab 页面：**
| 页面 | 路径 |
|------|------|
| 启动页 | /pages/splash/splash |
| 菜品列表 | /pages/food/food-list |
| 菜品详情 | /pages/food/food-detail |
| 奶茶列表 | /pages/milk-tea/tea-list |
| 奶茶详情 | /pages/milk-tea/tea-detail |
| 订单详情 | /pages/order/order-detail |
| 订单列表 | /pages/order/order-list |
| 消息 | /pages/messages/messages |

### 共享组件

| 组件 | 路径 | 用途 |
|------|------|------|
| food-card | /components/food-card | 菜品卡片 |
| tea-card | /components/tea-card | 奶茶卡片 |
| order-card | /components/order-card | 订单卡片 |
| status-tag | /components/status-tag | 状态标签 |
| empty-state | /components/empty-state | 空状态占位 |
| loading | /components/loading | 加载中 |

---

## 六、MVP 开发分步

### 阶段 1：后端基础设施（任务 1.1 - 1.4）
1. Spring Boot 多模块项目初始化
2. 数据库建表 + MyBatis Plus 实体
3. JWT 认证 + 微信登录
4. 文件上传（MinIO）

### 阶段 2：内容模块（任务 2.1 - 2.3）
5. 菜品 CRUD + 分类 + 分页搜索
6. 奶茶 CRUD + 品牌 + 分页搜索
7. 热门排序 + Redis 缓存

### 阶段 3：核心业务闭环（任务 3.1 - 3.4）
8. 心愿订单 CRUD + 状态机
9. AI 分析统一接口 + OpenAI 实现
10. 通知 + RabbitMQ 异步推送
11. 首页聚合接口

### 阶段 4：小程序前端（任务 4.1 - 4.8）
12. 项目初始化 + 网络层 + 登录
13. 首页
14. 菜品列表 + 详情
15. 奶茶列表 + 详情
16. 创建心愿 + AI 推荐
17. 订单列表 + 详情 + 状态追踪
18. 消息 + 通知
19. 我的页面

### 阶段 5：联调验收（任务 5.1 - 5.2）
20. 端到端联调
21. 异常场景覆盖

---

## 七、非功能指标

| 指标 | 目标 |
|------|------|
| 接口响应 | < 2s |
| AI 响应 | < 10s |
| 并发支持 | 1000+ |
| 缓存命中率 | > 80% |

---

## 八、AI 降级策略

`
一级：正常返回，显示"AI 生成中…"
二级：切换备用模型（OpenAI → Gemini → DeepSeek）
三级：使用静态模板兜底
`

---

## 九、后续迭代（V1.0、V2.0）

- V1.0：收藏、评价打分、历史记录、成就系统
- V2.0：情侣空间、礼物推荐、约会推荐、纪念日提醒
- 后续：H5 适配方案 B

