# 408随身记 App 架构决策（v2）

## 选型结论

- 前端跨端框架：`uni-app`
- 后端：继续使用微信云开发（云函数、数据库、云存储）
- 接入方式：App 端通过 HTTPS 调用 `api-gateway` 云函数，不直接依赖 `wx.cloud`

## 选择 uni-app 的原因

1. 对小程序结构迁移友好，可降低首版改造成本。
2. App 与小程序可分阶段并行维护，适合渐进式上线。
3. 生态对移动端基础能力支持较完整（登录、网络、存储、路由）。

## 后端交互规范

- 统一 API Base URL：由环境变量注入（dev/staging/prod）。
- 统一响应结构：
  - `success`
  - `code`
  - `message`
  - `data`
- 统一鉴权头：`Authorization: Bearer <accessToken>`

## 当前阶段落地范围（M1）

- 新增 `cloudfunctions/api-gateway` 作为 v2 API 入口。
- 已实现基础路由：
  - `GET /health`
  - `POST /auth/wechat-app-login`（App 微信移动应用 OAuth：`code` 或 `accessToken`+`openId`）
  - `POST /auth/dev-login`
  - `GET /user/me`
  - `POST /user/update-profile`

## 后续约束

- 新增业务接口必须通过 `api-gateway` 暴露。
- 业务逻辑优先沉淀到 `services` 层，避免路由层堆积逻辑。
- 小程序存量调用保持可用，不在本阶段强制迁移。
