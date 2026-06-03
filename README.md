# 💕 LoveFood Agent（恋爱点餐助手）

> 一款专属于情侣之间的智能愿望下单平台。女朋友许愿，男朋友买单，AI 全程助攻！

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-brightgreen)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-17-orange)](https://adoptium.net/)
[![WeChat](https://img.shields.io/badge/WeChat%20Mini%20Program-native-07C160)](https://developers.weixin.qq.com/miniprogram/dev/framework/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED)](https://docs.docker.com/compose/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1)](https://www.mysql.com/)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D)](https://redis.io/)
[![RabbitMQ](https://img.shields.io/badge/RabbitMQ-3-FF6600)](https://www.rabbitmq.com/)
[![MinIO](https://img.shields.io/badge/MinIO-latest-C72E49)](https://min.io/)

---

## 📖 项目简介

女朋友可以通过微信小程序提交：

- 🍜 想吃的菜
- 🧋 想喝的奶茶
- 🍪 想吃的零食
- 🍉 想买的水果
- 🎁 想要的礼物

系统自动创建订单，调用 AI 分析生成制作方案并推荐购买渠道，实时推送通知给男朋友，全程跟踪处理进度，统计情侣互动数据。

### 核心价值

| 角色 | 价值 |
|------|------|
| 👧 **女朋友** | 快速表达需求，无需反复沟通，获得情绪价值 |
| 👦 **男朋友** | 即时收到提醒，清楚知道要做什么，获得明确行动指引 |
| 🤖 **AI Agent** | 智能分析愿望，生成制作方案，推荐最优购买渠道 |

---

## 🏗️ 技术架构

```
┌──────────────────────┐
│   微信小程序 (Frontend)  │
│   WeChat Mini Program   │
└──────────┬───────────┘
           │ HTTPS / WebSocket
┌──────────▼───────────┐
│   Spring Boot 3.2.5   │
│   (Backend API)       │
│   ┌───────────────┐   │
│   │  JWT 鉴权      │   │
│   │  MyBatis-Plus  │   │
│   │  MapStruct     │   │
│   │  Knife4j 文档  │   │
│   └───────────────┘   │
└───┬───┬───┬───┬──────┘
    │   │   │   │
┌───▼┐ ┌▼─┐ ┌▼──┐ ┌▼───┐
│MySQL│Redis│ MQ │MinIO│
│ 8.0 │  7  │3.x │latest│
└────┘ └───┘ └───┘ └───┘
```

### 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| **前端** | 微信小程序原生框架 | 组件化开发 |
| **后端** | Spring Boot 3.2.5 + Java 17 | RESTful API，分层架构 |
| **ORM** | MyBatis-Plus 3.5.6 | 简化 CRUD，分页插件 |
| **鉴权** | JWT (jjwt 0.12.5) | 无状态认证 |
| **文档** | Knife4j 4.5.0 | 自动生成 API 文档 |
| **数据库** | MySQL 8.0 | 主数据存储 |
| **缓存** | Redis 7 | 会话管理、热点数据 |
| **消息队列** | RabbitMQ 3.x | 异步通知、订单状态流转 |
| **对象存储** | MinIO | 图片/文件存储 |
| **AI** | OpenAI API | 愿望分析、方案生成、渠道推荐 |
| **部署** | Docker Compose | 一键启动全部服务 |

---

## 📁 项目结构

```
project_260601_xiaowu_1/
├── lovefood-miniapp/          # 微信小程序前端
│   ├── app.js                 # 小程序入口
│   ├── app.json               # 全局配置
│   ├── app.wxss               # 全局样式
│   ├── components/            # 公共组件
│   │   ├── food-card/         # 菜品卡片
│   │   ├── tea-card/          # 奶茶卡片
│   │   ├── order-card/        # 订单卡片
│   │   ├── status-tag/        # 状态标签
│   │   ├── empty-state/       # 空状态
│   │   └── loading/           # 加载组件
│   ├── pages/                 # 页面
│   │   ├── splash/            # 启动页
│   │   ├── home/              # 首页
│   │   ├── food/              # 美食模块
│   │   ├── milktea/           # 奶茶模块
│   │   ├── wish/              # 许愿页
│   │   ├── ai/                # AI 推荐
│   │   ├── tracking/          # 进度跟踪
│   │   ├── order/             # 订单详情
│   │   ├── messages/          # 消息中心
│   │   └── me/                # 个人中心
│   ├── utils/                 # 工具函数
│   │   ├── const.js           # 常量定义
│   │   └── request.js         # 网络请求封装
│   └── images/                # 图标资源
│
├── lovefood-server/           # Spring Boot 后端
│   ├── pom.xml                # Maven 依赖配置
│   ├── Dockerfile             # Docker 镜像构建
│   ├── docker-compose.yml     # 一键部署配置
│   └── src/
│       ├── main/java/com/lovefood/
│       │   └── LoveFoodApplication.java   # 启动类
│       └── main/resources/
│           ├── application.yml            # 主配置
│           ├── application-dev.yml        # 开发环境配置
│           └── db/schema.sql              # 数据库初始化脚本
│
├── V2.0_LoveFood Agent最终项目规格说明书.md   # 项目规格说明书
├── 2026-06-02-lovefood-mvp-design.md          # MVP 设计文档
└── README.md
```

---

## 🚀 快速开始

### 环境要求

- **JDK 17+**
- **Maven 3.8+**
- **Docker & Docker Compose**
- **微信开发者工具**（用于运行小程序）

### 1. 启动后端服务

```bash
cd lovefood-server

# 启动所有基础设施（MySQL、Redis、RabbitMQ、MinIO）+ 后端服务
docker-compose up -d
```

等待所有容器启动后，访问：

| 服务 | 地址 | 说明 |
|------|------|------|
| 后端 API | http://localhost:8080 | Spring Boot 服务 |
| API 文档 | http://localhost:8080/doc.html | Knife4j 文档 |
| MinIO 控制台 | http://localhost:9001 | 对象存储管理（admin/minioadmin） |
| RabbitMQ 管理 | http://localhost:15672 | 消息队列管理（guest/guest） |

### 2. 配置微信小程序

1. 打开 **微信开发者工具**
2. 导入项目目录 `lovefood-miniapp`
3. 修改 `utils/const.js` 中的 `BASE_URL` 为你的后端地址
4. 在 `project.config.json` 中填入你的 AppID

### 3. 运行小程序

在微信开发者工具中点击「编译」，即可在模拟器中预览。

---

## ⚙️ 环境变量

在 `docker-compose.yml` 中可配置：

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `OPENAI_API_KEY` | `sk-xxx` | OpenAI API 密钥（AI 功能必需） |
| `MYSQL_ROOT_PASSWORD` | `root` | MySQL 密码 |
| `MINIO_ROOT_USER` | `minioadmin` | MinIO 用户名 |
| `MINIO_ROOT_PASSWORD` | `minioadmin` | MinIO 密码 |

---

## 📱 小程序功能模块

| 模块 | Tab | 功能 |
|------|-----|------|
| 🏠 首页 | 首页 | 快速入口、推荐菜品、热门奶茶 |
| 🙏 许愿 | 许愿 | 提交愿望（菜/奶茶/零食/水果/礼物） |
| 🤖 AI推荐 | AI推荐 | AI 智能分析、方案生成、渠道推荐 |
| 📊 进度 | 进度 | 订单状态跟踪、处理进度 |
| 👤 我的 | 我的 | 个人中心、订单历史、情侣统计 |

---

## 📄 相关文档

- [项目规格说明书](./V2.0_LoveFood%20Agent（恋爱点餐助手）最终项目规格说明书.md) - 详细的产品需求、系统架构、数据库设计、API 设计
- [MVP 设计文档](./2026-06-02-lovefood-mvp-design.md) - MVP 阶段的功能范围与设计决策

---

## 📝 License

本项目仅供学习交流使用。

---

Made with ❤️ for couples