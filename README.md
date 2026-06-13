# 🚀 我的个人 Dashboard

> 一个基于 React + Node.js 的个人消息聚合与 AI 智能日程管理平台

<img width="1768" height="1382" alt="1" src="https://github.com/user-attachments/assets/86106b36-a5a0-45de-8e1c-b8ccc30cdfa9" />
<img width="1594" height="1226" alt="2" src="https://github.com/user-attachments/assets/276edf84-cfdd-4dec-a946-c53df6ba60af" />


---

## 📋 项目概述

本项目是一个**个人消息聚合 Dashboard**，通过 IMAP 协议连接多个邮箱，利用 AI 大模型自动提取邮件中的日程事件（会议、饭局、参展等），并以可视化日程表形式呈现。

同时支持通过手机消息转发器，将微信、短信等移动端消息统一汇聚到平台管理。

---

## ✨ 已实现功能

| 功能模块    | 说明                                     | 状态 |
| ------- | -------------------------------------- | -- |
| 多邮箱聚合   | 支持网易 163/126、QQ 邮箱、Gmail 等主流邮箱 IMAP 接入 | ✅  |
| 智能消息过滤  | 自动过滤音乐、电商、短视频等娱乐类通知，只保留工作相关邮件          | ✅  |
| AI 日程提取 | 基于智谱清言 GLM-5.1 大模型，自动识别邮件中的会议、饭局、参展等事件   | ✅  |
| 可视化日程表  | 按时间排序展示提取的日程，包含事件类型、地点、参与人员            | ✅  |
| 移动端消息转发 | 通过 SmsForwarder 将微信、短信等手机消息转发至邮箱，统一读取  | ✅  |
| 前后端分离架构 | React 前端 + Express 后端，RESTful API 通信   | ✅  |

---

## 🛠 技术栈

### 前端

| 技术                    | 用途           |
| --------------------- | ------------ |
| React 18 + TypeScript | UI 框架与类型安全   |
| Vite                  | 构建工具与开发服务器   |
| Fetch API             | HTTP 请求与后端通信 |

### 后端

| 技术                | 用途         |
| ----------------- | ---------- |
| Node.js + Express | Web 服务器与路由 |
| TypeScript        | 类型安全       |
| imapflow          | 邮件服务器协议连接  |
| 智谱清言 API          | AI 大模型日程提取 |
| dotenv            | 环境变量管理     |

### 移动端

| 工具                     | 用途              |
| ---------------------- | --------------- |
| SmsForwarder (Android) | 监听微信、短信通知并转发至邮箱 |

---

## 🚀 快速开始（复刻指南）

### 环境要求

* Node.js ≥ 18.x
* npm ≥ 9.x
* Git
* Android 手机（用于消息转发，可选）

---

### 1. 克隆项目

```bash
git clone https://github.com/你的用户名/my-personal-dashboard.git
cd my-personal-dashboard
```

---

### 2. 配置后端

```bash
cd backend

# 安装依赖
npm install

# 创建环境变量文件
cp .env.example .env
```

编辑 `backend/.env`：

```env
PORT=3001

# 网易邮箱（必须）
EMAIL_163_USER=你的邮箱@163.com
EMAIL_163_PASS=你的16位授权码

# QQ 邮箱（可选）
EMAIL_QQ_USER=你的QQ号@qq.com
EMAIL_QQ_PASS=QQ16位授权码

# Gmail（可选）
EMAIL_GMAIL_USER=你的邮箱@gmail.com
EMAIL_GMAIL_PASS=应用专用密码

# 智谱 AI（必须）
ZHIPU_API_KEY=你的API密钥
```

#### 获取授权码

**网易邮箱**

```text
登录 mail.163.com
→ 设置
→ POP3/SMTP/IMAP
→ 开启 IMAP
→ 获取授权码
```

**QQ 邮箱**

```text
登录 mail.qq.com
→ 设置
→ 账户
→ 开启 IMAP/SMTP
→ 获取 16 位授权码
```

**Gmail**

```text
开启两步验证
→ 生成应用专用密码
```

**智谱 AI**

```text
访问 open.bigmodel.cn
→ 创建 API Key
```

---

### 3. 启动后端

```bash
npm run dev
```

服务运行于：

```text
http://localhost:3001
```

---

### 4. 配置前端

```bash
cd ../frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

浏览器访问：

```text
http://localhost:5173
```

---

### 5. 移动端消息转发（可选）

#### 安装 SmsForwarder

下载地址：

```text
https://github.com/pppscn/SmsForwarder/releases
```

安装 APK 后授予以下权限：

* 短信读取权限
* 通知使用权（监听微信、钉钉等）
* 后台运行权限
* 电池白名单权限

---

#### 配置发送通道

| 参数      | 值            |
| ------- | ------------ |
| 通道类型    | 电子邮箱         |
| SMTP服务器 | smtp.163.com |
| 端口      | 465          |
| 发件邮箱    | 你的163邮箱      |
| 密码      | 客户端授权码       |
| 收件邮箱    | 你的163邮箱      |

---

#### 配置转发规则

| 配置项  | 内容     |
| ---- | ------ |
| 规则类型 | App 通知 |
| 应用选择 | 微信、短信  |
| 发送通道 | 网易邮箱   |

保存后发送一条微信消息测试即可。

---

## 📁 项目结构

```text
my-personal-dashboard/
├── backend/
│   ├── src/
│   │   ├── index.ts
│   │   ├── emailService.ts
│   │   └── aiService.ts
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   └── api.ts
│   └── package.json
│
├── docs/
│   └── images/
│       ├── dashboard-preview-1.png
│       └── dashboard-preview-2.png
│
├── .gitignore
└── README.md
```

---

## 🔒 安全提示

* 部署到服务器时请重新配置环境变量
* 建议将仓库设置为 Private（如仅个人使用）

---

## 📝 更新日志

| 日期         | 更新内容                       |
| ---------- | -------------------------- |
| 2026-06-09 | 项目初始化，完成前后端基础架构            |
| 2026-06-09 | 接入网易邮箱 IMAP，实现邮件读取         |
| 2026-06-11 | 接入智谱清言 AI，实现单封邮件智能总结       |
| 2026-06-11 | 实现多邮箱并行拉取（网易 / QQ / Gmail） |
| 2026-06-11 | 实现 AI 批量日程提取，生成可视化日程表      |
| 2026-06-11 | 接入 SmsForwarder，实现移动端消息转发  |
| 2026-06-13 | 优化消息过滤机制，自动排除娱乐类通知         |
| 2026-06-13 | 项目上线 GitHub                |

---

## 🎯 未来规划

* [ ] 接入钉钉官方 API，读取日程与审批数据
* [ ] 实现定时自动刷新
* [ ] 部署至云服务器，支持公网访问
* [ ] 添加用户登录系统
* [ ] 支持多账号管理
* [ ] 接入企业微信机器人
* [ ] 支持 Outlook 邮箱
* [ ] 支持 Telegram 消息聚合

---

## 📄 License

MIT License

本项目由 **Devonte** 开发，基于 React + Node.js + 智谱 AI 构建。

---

## ⭐ Star History

如果这个项目对你有帮助，欢迎点一个 Star ⭐
