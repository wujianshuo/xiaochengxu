# 💖 情侣专属互动小程序 (Couples MiniApp)

一款为情侣量身定制的专属微信互动小程序。提供互相绑定、双向动态、情侣点单、愿望打卡和家里库存管理等丰富有趣的互动功能。

本项目采用 **前后端分离** 架构：前端使用 Vue 3 + uni-app 构建微信小程序，后端使用 Node.js + Express 提供 RESTful API，数据库使用 MySQL。

---

## 🏗️ 目录结构

```text
├── miniapp/             # 小程序前端代码 (Vue3 + Vite + uni-app)
│   ├── src/             # 源码目录
│   │   ├── pages/       # 页面 (mine, order, task, inventory)
│   │   └── utils/       # 工具类，包含全局的接口地址配置 config.ts
│   └── package.json
│
├── server/              # 后端服务代码 (Node.js + Express + TypeScript)
│   ├── src/             # 源码目录
│   │   ├── routes/      # 路由控制器 (auth, order, task, inventory)
│   │   ├── db.ts        # 数据库连接池配置
│   │   ├── index.ts     # 服务入口文件
│   │   └── init.sql     # 数据库表结构初始化脚本
│   ├── uploads/         # 用户上传的静态文件目录 (头像等)
│   ├── .env             # 环境变量配置 (需手动创建)
│   └── package.json
└── README.md            # 项目说明文档
```

---

## ✨ 核心功能亮点

- **👩‍❤️‍👨 专属绑定**：真实微信用户授权体系（`jscode2session`），一人邀请，一人确认即可完成不可磨灭的情侣绑定。
- **🍱 默契点单**：今天想吃什么/喝什么？直接下发做饭/奶茶点单提醒，对方能收到提醒接单，还支持在线“疯狂催单”。
- **🎁 愿望小店**：日常做家务、早起等打卡能积累“恩爱积分”，消耗积分可在小店中兑换“免除洗碗券”、“十分钟按摩券”等专属权益。
- **📦 共享库存**：家里的鸡蛋还剩几个？纸巾快用完了吗？双方共同维护家里物资，杜绝重复购买。
- **📸 真实资料展示**：微信原生体验，完美支持微信最新头像和昵称获取规则。

---

## 🚀 快速启动指南

### 1. 环境准备
确保你的电脑已经安装了以下环境：
- [Node.js](https://nodejs.org/) (推荐 v18+)
- [MySQL](https://www.mysql.com/) (版本 5.7 或 8.0)
- [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)

### 2. 数据库配置
1. 启动本地 MySQL 服务。
2. 登录 MySQL 命令行或数据库可视化工具（如 Navicat, DataGrip）：
   ```sql
   CREATE DATABASE love_sql DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. 执行后端 `server/src/init.sql` 中的全部 SQL 脚本，完成表结构的创建。

### 3. 后端服务运行 (server)
进入 `server` 目录，安装依赖：
```bash
cd server
npm install
```
创建环境变量配置文件 `.env`：
```bash
# 复制 .env.example (如果有) 或者直接创建 .env 并填入以下内容：
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=你的数据库密码
DB_NAME=love_sql

# 微信小程序信息（重要：必需填入真实的配置才能登录）
WX_APPID=你的微信小程序AppID
WX_APPSECRET=你的微信小程序AppSecret

JWT_SECRET=your_jwt_secret_key_change_me
PORT=3000
```
启动后端：
```bash
npm run dev
# 看到 "🚀 [Server] 服务已启动: http://localhost:3000" 即表示成功。
```

### 4. 前端小程序运行 (miniapp)
由于小程序在真机测试时不能请求 `localhost`，需要修改配置文件。
1. 查看你本机的局域网 IP (例如 `192.168.1.100`)。
2. 打开 `miniapp/src/utils/config.ts`，将 `SERVER_URL` 替换为你的 IP：
   ```typescript
   export const SERVER_URL = 'http://你的局域网IP:3000'
   ```
3. 进入 `miniapp` 目录，安装依赖并启动编译：
   ```bash
   cd miniapp
   npm install
   npm run dev:mp-weixin
   ```
4. 打开 **微信开发者工具**：
   - 选择导入项目。
   - 目录选择为 `miniapp/dist/dev/mp-weixin`。
   - 填入你真实的 AppID（需与后端 `.env` 中保持一致）。
   - （如果你使用局域网 IP 测试，请在右上角 `详情 -> 本地设置` 中勾选 `不校验合法域名、web-view（业务域名）、TLS版本以及HTTPS证书`）。

一切就绪！现在你可以在微信开发者工具里预览，或者点击“预览”扫码在真机上体验真实的情侣互动功能啦！

---

## 🛠️ 技术栈详情

- **前端**: Vue 3 (Composition API) + Vite + uni-app
- **样式**: SCSS (利用其强悍的嵌套及变量支持，UI 清新唯美)
- **后端框架**: Node.js + Express
- **数据库驱动**: mysql2/promise (避免传统回调地狱)
- **鉴权**: JWT (JSON Web Tokens)
- **文件处理**: Multer (安全、高效处理头像等多媒体图片上传)
- **网络通信**: fetch API (Node 原生) / uni.request

---

## 📝 开发约定 & 注意事项
1. **微信安全机制**：微信的 `jscode2session` 接口可能受到本地代理（如 Clash, Sing-box）的影响导致 `ECONNRESET`。若发生该错误，可以在 `auth.ts` 中手动清除 `process.env.HTTP_PROXY` 等环境变量，这部分代码已在服务中内置。
2. **静态文件**：后端代码已将 `server/uploads` 目录设为公共静态资源池。如果清空数据库，请记得一并清空 `uploads/avatars` 下的多余图片以免浪费磁盘空间。
