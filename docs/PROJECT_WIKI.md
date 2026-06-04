# [项目名称] 项目维基

> 最后更新：[YYYY-MM-DDTHH:mm]　｜　版本：v0.1.0　｜　状态：规划中 / 开发中 / 测试中 / 已上线

---

## 目录

- [项目概览](#项目概览)
- [快速开始](#快速开始)
- [架构设计](#架构设计)
- [模块文档](#模块文档)
- [API 参考](#api-参考)
- [数据模型](#数据模型)
- [配置说明](#配置说明)
- [开发指南](#开发指南)
- [部署指南](#部署指南)
- [测试指南](#测试指南)
- [监控与日志](#监控与日志)
- [已知问题与技术债](#已知问题与技术债)
- [常见问题](#常见问题)
- [里程碑与版本规划](#里程碑与版本规划)

---

## 项目概览

### 产品定位

[一句话说清楚：这是什么产品、解决什么问题、核心价值是什么]

### 核心价值

| 用户痛点 | 本产品的解决方案 |
|---------|---------------|
| [痛点1] | [解决方案1] |
| [痛点2] | [解决方案2] |

### 目标用户

[具体描述目标用户群体：角色、使用场景、核心诉求]

### 快速导航

| 文档 | 说明 | 链接 |
|------|------|------|
| 产品需求 | Product Spec | [Product-Spec.md](../Product-Spec.md) |
| 决策记录 | 关键决策及原因 | [DECISION_LOG.md](DECISION_LOG.md) |
| 术语表 | 项目专属术语 | [GLOSSARY.md](GLOSSARY.md) |
| 变更日志 | Spec 变更 + 版本发布 | [CHANGELOG.md](CHANGELOG.md) |
| 架构设计 | 技术方案总览 | [architecture/tech-stack.md](architecture/tech-stack.md) |
| 数据库设计 | Schema + 索引 | [architecture/database-schema.md](architecture/database-schema.md) |
| API 设计 | 接口规范 | [architecture/api-design.md](architecture/api-design.md) |

---

## 快速开始

### 环境要求

| 工具 | 最低版本 | 安装方式 |
|------|---------|---------|
| [工具1，如 Node.js] | >= [版本] | [官网链接或命令] |
| [工具2，如 Python] | >= [版本] | [官网链接或命令] |

### 安装步骤

```bash
# 1. 克隆仓库
git clone [仓库地址]
cd [项目目录]

# 2. 安装依赖
[安装命令，如: npm install / pip install -e ".[dev]" / go mod tidy]

# 3. 配置环境变量
cp .env.example .env.local
# 编辑 .env.local，至少填入以下必需变量：
#   [变量名1]：[说明]
#   [变量名2]：[说明]

# 4. 初始化数据库（如需要）
[迁移命令，如: python manage.py migrate / npx prisma migrate dev]

# 5. 启动开发服务器
[启动命令，如: npm run dev / uvicorn main:app --reload / go run ./cmd/...]
```

### 访问地址

| 服务 | 地址 | 备注 |
|------|------|------|
| 主应用 | http://localhost:[PORT] | 前端入口 |
| API | http://localhost:[PORT]/api | 后端接口 |
| API 文档 | http://localhost:[PORT]/docs | Swagger UI（如有） |
| 管理后台 | http://localhost:[PORT]/admin | 仅限管理员（如有） |

---

## 架构设计

### 系统架构图

```
[在此处放置 ASCII 架构图，或使用 Mermaid]

示例（前后端分离）：
┌─────────────┐     HTTPS      ┌─────────────────┐
│   浏览器     │ ──────────────▶│   前端 (Next.js) │
└─────────────┘                └────────┬────────┘
                                        │ API 请求
                               ┌────────▼────────┐
                               │  后端 (FastAPI)  │
                               └────────┬────────┘
                                        │
                    ┌───────────────────┼───────────────────┐
                    │                   │                   │
           ┌────────▼──────┐  ┌────────▼──────┐  ┌────────▼──────┐
           │  PostgreSQL   │  │     Redis      │  │  外部 AI API  │
           └───────────────┘  └───────────────┘  └───────────────┘
```

> 详细方案见 [docs/architecture/tech-stack.md](architecture/tech-stack.md)

### 技术选型

| 层级 | 技术 | 版本 | 选型原因 |
|------|------|------|---------|
| 前端框架 | [技术] | [版本] | [原因] |
| 后端框架 | [技术] | [版本] | [原因] |
| 数据库 | [技术] | [版本] | [原因] |
| 缓存 | [技术] | [版本] | [原因] |
| AI 能力 | [技术] | [版本] | [原因] |
| 部署 | [技术] | [版本] | [原因] |

### 核心架构决策

> 完整决策记录见 [DECISION_LOG.md](DECISION_LOG.md)

| 决策主题 | 结论 | 日期 |
|---------|------|------|
| [如：认证方案] | [如：选用 JWT，原因：无状态、易扩展] | [日期] |
| [如：数据库选型] | [如：PostgreSQL，原因：关系型数据 + 全文检索] | [日期] |

---

## 模块文档

### 模块概览

| 模块 | 路径 | 职责 | 状态 |
|------|------|------|------|
| [模块名，如：认证模块] | `src/auth/` | [职责描述] | ⬜ 待开发 |
| [模块名，如：用户模块] | `src/users/` | [职责描述] | 🔄 开发中 |
| [模块名，如：AI 服务] | `src/ai/` | [职责描述] | ✅ 已完成 |

### [模块名1]

**职责**：[该模块负责什么，一句话描述]

**主要文件**：

| 文件 | 说明 |
|------|------|
| `[路径/文件名]` | [文件说明] |
| `[路径/文件名]` | [文件说明] |

**对外接口**：
- [接口或函数名]：[说明]

**依赖关系**：
- 依赖：[模块A]、[外部服务B]
- 被依赖：[模块C]

**注意事项**：
- [关键限制或注意点]

---

## API 参考

> 完整 API 文档见 [docs/api/](api/)，或访问 http://localhost:[PORT]/docs（Swagger UI）

### 认证方式

[描述认证机制，例如：]
- 请求头：`Authorization: Bearer <JWT_TOKEN>`
- Token 有效期：[X 小时]
- 刷新方式：调用 `POST /api/auth/refresh`

### 核心端点

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|:----:|
| POST | `/api/auth/login` | 用户登录，返回 Token | ❌ |
| GET | `/api/users/me` | 获取当前用户信息 | ✅ |
| GET | `/api/[资源]` | 列表查询（支持分页） | ✅ |
| POST | `/api/[资源]` | 创建 | ✅ |
| PATCH | `/api/[资源]/:id` | 更新 | ✅ |
| DELETE | `/api/[资源]/:id` | 删除 | ✅ |

### 统一响应格式

```json
{
  "success": true,
  "data": {},
  "error": null,
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100
  }
}
```

### 错误码

| 状态码 | 错误码 | 说明 |
|--------|--------|------|
| 400 | `VALIDATION_ERROR` | 请求参数校验失败 |
| 401 | `UNAUTHORIZED` | 未登录或 Token 失效 |
| 403 | `FORBIDDEN` | 无权限执行此操作 |
| 404 | `NOT_FOUND` | 资源不存在 |
| 500 | `INTERNAL_ERROR` | 服务器内部错误 |

---

## 数据模型

> 完整 Schema 见 [docs/architecture/database-schema.md](architecture/database-schema.md)

### 实体关系图

```mermaid
erDiagram
    User ||--o{ Post : "创建"
    User {
        string id PK
        string email UK
        string name
        datetime created_at
    }
    Post {
        string id PK
        string user_id FK
        string title
        string content
        datetime created_at
    }
```

### 主要数据表

| 表名 | 说明 | 主键 | 关键索引 |
|------|------|------|---------|
| `[表名]` | [说明] | `id` | `[索引字段]` |
| `[表名]` | [说明] | `id` | `[索引字段]` |

---

## 配置说明

### 环境变量

| 变量名 | 必需 | 默认值 | 说明 |
|--------|:----:|--------|------|
| `DATABASE_URL` | ✅ | — | 数据库连接字符串 |
| `SECRET_KEY` | ✅ | — | JWT 签名密钥，生产环境须使用随机长字符串 |
| `[AI_API_KEY]` | ✅ | — | AI 服务 API 密钥 |
| `DEBUG` | ❌ | `false` | 是否开启调试模式，生产环境必须为 false |
| `LOG_LEVEL` | ❌ | `info` | 日志级别：debug / info / warn / error |

> 完整模板见项目根目录 `.env.example`

---

## 开发指南

### 目录结构

```
[项目根目录]/
├── src/                    # 源代码
│   ├── [模块1]/            # [说明]
│   ├── [模块2]/            # [说明]
│   └── [模块3]/            # [说明]
├── tests/                  # 测试文件
├── docs/                   # 项目文档
├── .claude/                # Claude Code 配置
├── .env.example            # 环境变量模板
└── [配置文件]              # 构建/包管理配置
```

### 开发规范

| 规范类型 | 文档链接 |
|---------|---------|
| 代码风格 | [.claude/rules/coding-style.md](../.claude/rules/coding-style.md) |
| 测试规范 | [.claude/rules/testing.md](../.claude/rules/testing.md) |
| Git 工作流 | [.claude/rules/git-workflow.md](../.claude/rules/git-workflow.md) |
| 安全规范 | [.claude/rules/security.md](../.claude/rules/security.md) |

### 常用命令

```bash
# 开发
[开发命令]

# 单元测试
[测试命令]

# 覆盖率报告
[覆盖率命令]

# 代码检查
[lint 命令]

# 类型检查
[类型检查命令]

# 构建
[构建命令]
```

### 分支与提交规范

- 默认在 `main` 分支直接开发
- 提交格式：`<type>(<scope>): <description>`
- 类型：`feat` / `fix` / `refactor` / `docs` / `test` / `chore`

---

## 部署指南

### 环境说明

| 环境 | 访问地址 | 分支 | 说明 |
|------|---------|------|------|
| 本地开发 | http://localhost:[PORT] | main | 本机运行 |
| 生产 | [地址] | main | 正式环境 |

### 生产部署步骤

```bash
# 1. 拉取最新代码
git pull origin main

# 2. 安装/更新依赖
[命令]

# 3. 构建（如需要）
[构建命令]

# 4. 执行数据库迁移
[迁移命令]

# 5. 重启服务
[重启命令，如: systemctl restart app / pm2 restart app]
```

### 注意事项

- 生产环境必须设置 `DEBUG=false`
- 部署前确认所有环境变量已配置
- 重大版本更新前先备份数据库

---

## 测试指南

### 覆盖率目标

| 模块类型 | 目标覆盖率 | 当前覆盖率 |
|---------|-----------|-----------|
| 核心业务逻辑 | ≥ 80% | [X]% |
| 工具函数 / 辅助模块 | ≥ 60% | [X]% |
| UI 组件（纯样式） | 豁免 | — |

### 测试命令

```bash
# 运行所有测试
[命令]

# 仅运行单元测试
[命令]

# 仅运行集成测试
[命令]

# 生成覆盖率报告
[命令]

# E2E 测试（需先启动服务）
[命令]
```

### 测试文件规范

- 测试文件放在 `tests/` 目录，或与源文件同级（`*.test.ts` / `test_*.py`）
- 命名格式：`test_[功能]_[场景]_[预期结果]`

---

## 监控与日志

### 日志

| 环境 | 输出位置 | 格式 |
|------|---------|------|
| 本地开发 | 控制台 stdout | 纯文本（可读） |
| 生产 | `[路径或服务]` | JSON 结构化 |

**日志级别使用规范**：
- `ERROR`：需要立即处理的错误（发邮件/告警）
- `WARN`：需要关注但不阻断的异常
- `INFO`：关键业务操作（登录、支付、核心流程）
- `DEBUG`：开发调试信息，**生产禁用**

---

## 已知问题与技术债

| # | 问题描述 | 严重程度 | 影响范围 | 计划修复版本 |
|---|---------|:-------:|---------|------------|
| 1 | [问题描述] | 🔴 高 | [范围] | v[X.X] |
| 2 | [问题描述] | 🟡 中 | [范围] | 待排期 |
| 3 | [问题描述] | 🟢 低 | [范围] | 有空再说 |

---

## 常见问题

### Q：启动时报错 `[常见错误信息]`？

**A**：[解决方案步骤]

### Q：[常见疑问2]？

**A**：[解答]

### Q：如何重置本地数据库？

**A**：
```bash
[重置命令]
```

---

## 里程碑与版本规划

### 里程碑甘特图

```mermaid
gantt
    title 项目里程碑
    dateFormat  YYYY-MM-DD
    section 需求与设计
    需求分析      :done,    req,    2026-01-01, 7d
    架构设计      :done,    design, after req, 5d
    section 开发
    核心功能      :active,  dev,    after design, 14d
    UI 实现       :         ui,     after dev, 7d
    section 测试与发布
    集成测试      :         test,   after ui, 5d
    Bug 修复      :         fix,    after test, 3d
    正式发布      :milestone, release, after fix, 1d
```

### 版本规划

| 版本 | 核心目标 | 包含功能 | 状态 |
|------|---------|---------|------|
| v0.1.0 | 技术验证 | [功能列表] | 🔄 开发中 |
| v1.0.0 | MVP 上线 | [功能列表] | ⬜ 待开发 |
| v1.1.0 | 功能完善 | [功能列表] | ⬜ 规划中 |
