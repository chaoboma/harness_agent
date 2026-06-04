# /design：架构设计

执行系统架构设计，将 Product Spec 转化为可执行的技术方案。整合 gstack 三层审查机制。

**前置检查**：
- 读取 `Product-Spec.md`（不存在则提示先执行 `/prd`）
- 读取 `.claude/memory/CONTEXT.md` 获取技术栈信息

---

## 工具分工

| 层级 | 工具 | 职责 |
|------|------|------|
| 系统架构 | `architect` agent（项目自带 `.claude/agents/architect.md`，自动调用） | 系统设计、可扩展性评估 |
| 数据库设计 | `database-reviewer` agent（项目自带，有数据库时调用） | 数据库 Schema 验证 |
| 三层审查（可选） | `/gstack-autoplan`（gstack 可用时） | CEO 范围审查 + 设计审查 + 工程审查 |

> **边界**：本阶段**不**产出设计系统（色板 / 字体 / 组件样式规范）。视觉层交由 `/ui` 独立产出 `docs/design-system/`，含前端项目在 `/design` 完成后进入 `/ui`，再进入 `/dev`。

---

## 执行步骤

### Phase 1：技术规划

1. **技术选型**
   - 评估项目类型（前端/全栈/后端/CLI）
   - 推荐技术框架和工具
   - 记录架构决策（ADR 格式）

2. **数据模型设计**
   - 绘制 ER 图或 Schema 定义
   - 规划索引策略
   - 制定迁移计划

3. **API 设计**
   - 定义端点列表
   - 规范请求/响应格式
   - 确定认证方案（JWT / Session / OAuth）

4. **组件设计**（含前端时）
   - 组件层级结构
   - 状态管理方案
   - 路由结构

### Phase 2：三层审查（可选，复杂项目推荐）

调用 `/gstack-autoplan` 执行三层审查：
- **CEO 审查**（`/gstack-plan-ceo-review`）：范围合理性、MVP 边界
- **设计审查**（`/gstack-plan-design-review`）：7 维度评分（0-10）
- **工程审查**（`/gstack-plan-eng-review`）：架构验证、边界条件、图表

> 简单项目可跳过 Phase 2，直接进入 `/dev`。

### Phase 3：设计系统（交给 `/ui`）

> 本阶段**不产出**设计系统文档。视觉风格 / 调色板 / 排版 / 组件规范全部由 `/ui` 独立产出到 `docs/design-system/`。
> 本阶段仅需在 `tech-stack.md` 里记录前端技术栈（React / Vue / Tailwind / shadcn 等），作为 `/ui` 匹配组件库的依据。

**可参考 Skills**（如已安装则自动加载）：
- `architecture-patterns`：系统架构设计模式
- `api-design`：RESTful / GraphQL API 设计原则
- `backend-patterns`：后端服务设计模式
- `frontend-patterns`：前端架构模式（含前端时）
- `postgres-patterns`：PostgreSQL 数据库设计（使用 PG 时）

**输出文件**：
- `docs/architecture/tech-stack.md`
- `docs/architecture/database-schema.md`
- `docs/architecture/api-design.md`

**完成后必须**：
更新 `.claude/memory/CONTEXT.md`：
- 技术选型
- 数据模型摘要
- API 端点列表

**下一步**：
- 含前端项目 → `/ui`（产出设计系统）→ `/plan` → `/dev`
- 纯后端 / CLI → `/plan` → `/dev`
