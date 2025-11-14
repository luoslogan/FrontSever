# FastAPI 前端管理系统

这是一个基于 React + TypeScript + Vite 构建的前端管理系统, 用于与 FastAPI 后端服务集成。

## 技术栈

- **React 18** - UI框架
- **TypeScript** - 类型系统
- **Vite** - 构建工具
- **React Router v6** - 路由管理
- **Zustand** - 状态管理
- **React Query (TanStack Query)** - 服务端状态管理
- **Ant Design** - UI组件库
- **Axios** - HTTP客户端
- **Tailwind CSS** - CSS框架

## 项目结构

```
src/
├── components/          # 组件
│   ├── auth/           # 认证相关组件
│   ├── common/         # 通用组件
│   ├── layout/         # 布局组件
│   └── permissions/    # 权限相关组件
├── pages/              # 页面组件
│   ├── users/          # 用户管理页面
│   ├── roles/          # 角色管理页面
│   └── permissions/    # 权限管理页面
├── services/           # API服务层
├── store/              # 状态管理
├── types/              # TypeScript类型定义
├── utils/              # 工具函数
├── router/              # 路由配置
└── styles/              # 样式文件
```

## 功能特性

- ✅ 用户认证（登录、注册、登出）
- ✅ Token自动刷新
- ✅ 用户管理（CRUD、角色分配）
- ✅ 角色管理（CRUD、权限分配）
- ✅ 权限管理（CRUD）
- ✅ 路由守卫
- ✅ 响应式布局
- ✅ Docker支持 🐳

## 快速开始

### 方式1: Docker部署（推荐）⭐

> **最简单的方式**: 无需安装Node.js，一键启动！

```bash
# 1. 配置后端API地址（可选，默认http://localhost:8000）
export VITE_API_BASE_URL=http://your-backend-server.com

# 2. 启动服务
docker compose up -d

# 3. 访问应用
# 打开浏览器: http://localhost
```

**就这么简单！** 详细说明请查看 [操作手册](./docs/操作手册.md)

### 方式2: 本地开发（可选）

如果你更喜欢本地开发或需要调试：

```bash
# 1. 安装依赖
npm install

# 2. 创建.env文件（可选）
# VITE_API_BASE_URL=http://localhost:8000

# 3. 启动开发服务器
npm run dev
```

访问 http://localhost:3000

## 📚 文档

详细文档请查看 `docs/` 目录:

- **[项目学习指南](./docs/项目学习指南.md)** - 专为Python后端工程师设计的学习文档
  - 技术栈详解
  - 项目结构解析
  - 核心概念学习
  - 代码阅读路径
  - 常见问题解答

- **[操作手册](./docs/操作手册.md)** - 项目操作指南
  - 环境要求与安装步骤
  - 项目配置说明
  - 启动与运行指南
  - **Docker部署指南** 🐳
  - 构建部署流程
  - 常见问题解决

## API集成

本项目已完全集成后端 FastAPI 服务的所有API端点:

- `/api/v1/auth/*` - 认证相关
- `/api/v1/users/*` - 用户管理
- `/api/v1/roles/*` - 角色管理
- `/api/v1/permissions/*` - 权限管理

## 学习指南

### 对于Python后端工程师

1. **理解项目结构**: 从 `src/services/` 开始, 了解如何调用API
2. **学习React基础**: 查看 `src/pages/Login.tsx` 了解组件编写
3. **状态管理**: 查看 `src/store/authStore.ts` 了解状态管理
4. **路由配置**: 查看 `src/router/index.tsx` 了解路由设置
5. **类型定义**: 查看 `src/types/` 了解TypeScript类型系统

**推荐阅读顺序**: 先阅读 [操作手册](./docs/操作手册.md) 完成项目配置, 再阅读 [项目学习指南](./docs/项目学习指南.md) 深入学习前端知识。

## Docker文件说明

项目包含 **4个标准Docker文件**，用于前端服务的容器化部署：

| 文件 | 作用 | 必需性 |
|------|------|--------|
| `Dockerfile` | 定义镜像构建步骤 | ✅ 必需 |
| `docker-compose.yml` | 定义服务运行配置 | ✅ 必需 |
| `nginx.conf` | Nginx Web服务器配置 | ✅ 必需 |
| `.dockerignore` | 构建时排除文件 | ⚠️ 推荐 |

**详细说明**: 查看 [操作手册](./docs/操作手册.md#docker部署详解) 了解每个文件的作用和使用方法。

## 注意事项

- 确保后端服务运行在 `http://localhost:8000`
- 后端需要配置CORS允许前端域名
- Token存储在localStorage中, 生产环境建议使用更安全的存储方式
- Docker环境需要Docker >= 20.10 和 Docker Compose >= 2.0
- Node.js版本: 项目使用 Node.js 24 LTS (Docker镜像已配置)

## 常用命令

### Docker部署（推荐）

```bash
docker compose up -d              # 启动服务
docker compose ps                 # 查看服务状态
docker compose logs -f frontend   # 查看日志
docker compose down               # 停止服务
docker compose up -d --build     # 重新构建并启动
```

### 本地开发（可选）

```bash
npm install          # 安装依赖
npm run dev          # 启动开发服务器
npm run build        # 构建生产版本
npm run preview      # 预览生产版本
```

## 获取帮助

- 📖 查看 [操作手册](./docs/操作手册.md) 了解详细操作步骤
- 📚 查看 [项目学习指南](./docs/项目学习指南.md) 学习前端知识
- 🐛 遇到问题请查看文档中的"常见问题"章节

---

**祝你开发愉快！** 🚀
