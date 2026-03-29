# 408随身记 App（uni-app / HBuilderX）

本目录已切换为 `HBuilderX` 标准工程结构，可直接在 HBuilderX 中导入 `app` 目录。

## 目录结构

- `main.js`、`App.vue`、`pages.json`、`manifest.json`
- `pages/*`：登录、首页、目录、详情、我的页面骨架
- `api/*`：后端接口封装
- `utils/*`：网络请求与本地 token 管理
- `stores/*`：Pinia 状态管理
- `config/env.js`：`API_BASE_URL` 运行时配置

## 已落地能力

- 基础页面路由与 tabBar
- `/auth/dev-login` 联调登录
- `Bearer token` 注入与统一错误处理
- 用户会话状态管理（Pinia）

## 下一步

- 接入知识点目录/详情/收藏接口
- 迁移页面业务交互与状态一致性逻辑
