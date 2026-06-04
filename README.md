# Claude Code 项目开发模板 v5.0

一套完整的 AI 辅助软件开发工作流模板。架构：**A 外壳 + B 内核 + A 记忆层**。

- **A 外壳层**（本模板）：命令入口、阶段门禁、项目类型建模、中文约束
- **B 执行内核**（[superpowers](https://github.com/obra/superpowers)）：brainstorming / writing-plans / subagent-driven-development / TDD / systematic-debugging / code-review / verification 等 iron-law 级执行纪律
- **A 记忆/产物层**（本模板）：`Product-Spec.md`、`CONTEXT.md`、`docs/` 文档体系

> **v5.0 重大变化**：停用 ECC 插件（去除 30+ 个阻断式 hooks），改用 superpowers 作执行内核。详见 [`MIGRATION.md`](MIGRATION.md)。

复制本模板到新项目后即可获得：规范的开发流程指令、自动化记忆管理、代码质量规则、产品需求管理、多技术栈支持。

---

## 目录

- [快速开始](#快速开始)
- [前置环境安装](#前置环境安装)
- [初始化新项目](#初始化新项目)
- [可用指令一览](#可用指令一览)
- [开发流程](#开发流程)
- [工具分工说明](#工具分工说明)
- [文件结构说明](#文件结构说明)
- [常见问题](#常见问题)

---

## 快速开始

**已完成前置安装的用户**：

```bash
# 1. 复制模板到新项目
cp -r /path/to/project_template_CC_v5.0 /path/to/your-new-project
cd /path/to/your-new-project

# 2. 重置记忆文件（清除旧项目记录）
# 编辑 .claude/memory/CONTEXT.md，将所有字段重置为占位符

# 3. 初始化 git
rm -rf .git && git init
git add -A && git commit -m "chore: init from template v5.0"

# 4. 启动开发
claude
# 输入 /prd 开始需求收集
```

---

## 前置环境安装

> 以下为**一次性安装**，完成后所有项目共享。完整依赖说明见 [`SETUP.md`](SETUP.md)。

### 必需工具

| 工具 | 最低版本 | 安装命令 |
|------|---------|---------|
| Node.js | 18+ | [官网下载](https://nodejs.org/) |
| Claude Code | v2.1+ | `npm install -g @anthropic-ai/claude-code` |
| Anthropic API Key | — | 配置 `ANTHROPIC_API_KEY` 环境变量 |

### 🔴 第 1 步：安装 superpowers（必需）

superpowers 是模板的执行内核，缺失则 `/prd /plan /dev /verify /fix /ship` 等核心命令无法工作。

在 Claude Code 内执行：
```
/plugin marketplace add claude-plugins-official
/plugin install superpowers
```

验证：`ls ~/.claude/plugins/cache/claude-plugins-official/superpowers/` 应列出版本目录（5.1.0+）。

### ⛔ 第 2 步：停用 ECC 插件（如已安装）

本模板**不依赖** ECC 插件（`everything-claude-code`）。ECC 插件挂载 30+ 个全局阻断式 hooks（拦截 Bash / Edit / Write），会频繁打断工作流。

在 Claude Code 内：`/plugin` → 找到 `everything-claude-code` → **disable**。

> ECC 的有用能力（语言专项 skill、agent）已通过"独立 skill"和"复制进模板的 agent"保留，停用插件不影响模板功能。

### 🟡 第 3 步：安装 gstack（推荐）

gstack 为 `/review`（双模型审查 + 安全审计）、`/test`（浏览器 QA）提供深度增强。缺失时这些命令自动降级为 superpowers 原生能力，不报错。

```bash
# 安装 Bun（gstack 依赖）
npm install -g bun

# 一键安装（在 Claude Code 内粘贴执行）
git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack && cd ~/.claude/skills/gstack && ./setup --prefix
```

> `--prefix` 使所有 gstack 指令带 `gstack-` 前缀，避免与模板指令冲突。

### 🟡 第 4 步：安装 ECC-origin 独立 skills（推荐）

`e2e-testing` / `security-review` / `python-patterns` / `golang-patterns` 等独立 skill（安装在 `~/.claude/skills/`），为 `/test` `/review` 提供语言专项知识。缺失时降级。可用 `configure-ecc` skill 按需安装，或保留你已有的 `~/.claude/skills/` 下的独立 skill。

### 🟢 第 5 步：安装 Codex CLI（可选）

`/review` 内的可选交叉验证。缺失则跳过该步。

```bash
# 官方安装器（推荐，Windows 安装到 %LOCALAPPDATA%\OpenAI\Codex\bin\）
# 见 https://github.com/openai/codex
```

配置 `OPENAI_API_KEY` 环境变量后可用。

### 第 6 步：配置 API Keys

```bash
# 必需
ANTHROPIC_API_KEY=sk-ant-xxxxxxxx
# 可选（codex 交叉验证）
OPENAI_API_KEY=sk-xxxxxxxx
```

**Windows**：系统设置 → 环境变量 → 用户变量中添加。

---

## 初始化新项目

### 方式一：直接复制（推荐）

```bash
# macOS / Linux
cp -r /path/to/project_template_CC_v5.0 /path/to/your-new-project

# Windows PowerShell
Copy-Item -Recurse "C:\path\to\project_template_CC_v5.0" "C:\path\to\your-new-project"
```

### 方式二：Git Clone

```bash
git clone <模板仓库地址> your-new-project
cd your-new-project
rm -rf .git && git init
```

### 复制后必做

1. **重置记忆文件**：编辑 `.claude/memory/CONTEXT.md`，清空所有字段为占位符（保留顶部"事实源说明"注释和字段结构）
2. **删除模板自身的升级历史**（可选）：`docs/template-upgrade/` 是本模板 v4→v5 的设计与计划文档，新项目可直接删除。
3. **确认目录结构**：

```
your-new-project/
├── CLAUDE.md                  ✅ 主工作流配置
├── SETUP.md                   ✅ 依赖说明
├── MIGRATION.md               ✅ v4→v5 迁移指引
├── .claude/
│   ├── settings.json          ✅ Hooks 配置（3 个非阻断 hooks）
│   ├── commands/              ✅ 自定义指令（14 个）
│   ├── rules/                 ✅ 代码规范规则（含 karpathy.md）
│   ├── agents/                ✅ 5 个 Agent（architect/code-reviewer/planner/database-reviewer/ui-designer）
│   ├── skills/                ✅ 项目 Skill（4 个）
│   ├── hooks/                 ✅ 自动化脚本
│   └── memory/CONTEXT.md      ✅ 项目记忆
└── docs/                      ✅ 文档目录
```

4. **启动**：在项目目录内运行 `claude`

---

## 可用指令一览

### 项目内置指令（随模板复制，14 个）

| 指令 | 功能 | 内核 | 输出 |
|------|------|------|------|
| `/prd` | 需求收集 | `superpowers:brainstorming` + 外壳同步器 | `docs/superpowers/specs/*` + `Product-Spec.md` |
| `/design` | 架构设计 | `architect` agent（项目自带） | `docs/architecture/` |
| `/ui` | UI/UX 设计系统 | `ui-ux-pro-max` skill + `ui-designer` agent | `docs/design-system/` |
| `/plan` | 实施计划制定 | `superpowers:writing-plans` | `docs/superpowers/plans/*` |
| `/dev` | 开发构建 | 重型:worktree+`subagent-driven-development`+TDD;轻型:直接 TDD | 源代码 + 测试 |
| `/review` | 代码审查 + 安全扫描 | `/gstack-review`+`/gstack-cso`（推荐）/ `superpowers:requesting-code-review`（基线） | 审查报告 |
| `/test` | 集成 & E2E 测试 | `e2e-testing` skill + `/gstack-qa`（推荐） | 测试报告 |
| `/verify` | 交付前质量验证 | `superpowers:verification-before-completion` | 验证报告 |
| `/wiki` | 知识沉淀 | `knowledge-manager` skill | `docs/` 更新 |
| `/ship` | 一键交付 | `/review`→`/test`→`/wiki`+`finishing-a-development-branch` | 交付摘要 |
| `/iterate` | 需求迭代 | `superpowers:brainstorming` + 外壳同步器 | 更新 `Product-Spec.md` + `CHANGELOG.md` |
| `/fix` | 修复 / 调试 | `superpowers:systematic-debugging` | 根因定位 + 修复 |
| `/status` | 查看项目进度 | 纯读 `CONTEXT.md` | — |
| `/run` | 安装依赖 + 启动本地服务 | 纯项目逻辑 | — |

> v4.0 的 `/orchestrate` 已删除（→ 直接用 `superpowers:subagent-driven-development`）；`/db-review` 已并入 `/review` 的数据库审查段。

### superpowers 内核 skill（命令内点名调用）

`brainstorming` / `writing-plans` / `subagent-driven-development` / `test-driven-development` / `systematic-debugging` / `requesting-code-review` / `verification-before-completion` / `using-git-worktrees` / `finishing-a-development-branch` / `dispatching-parallel-agents`

### gstack 可选增强（gstack 可用时，`gstack-` 前缀）

| 指令 | 功能 |
|------|------|
| `/gstack-review` | 双模型对抗代码审查 |
| `/gstack-cso` | 14 阶段安全审计（OWASP + STRIDE） |
| `/gstack-qa` | 浏览器 QA + 健康评分 + 自动修复 |
| `/gstack-investigate` | 4 阶段系统化调试 |
| `/gstack-autoplan` | CEO + 设计 + 工程三层审查 |
| `/gstack-land-and-deploy` | 合并 + 部署 + 验证 |
| `/gstack-canary` | 部署后金丝雀监控 |

---

## 开发流程

### 从零开始（0 → 1）

**含前端的项目**：
```
/prd → /design → /ui → /plan → /dev → /review → /test → /wiki → /run
```

**纯后端 / CLI**：
```
/prd → /design → /plan → /dev → /review → /test → /wiki → /run
```

> `/prd` 用 brainstorming 想清楚需求并回写 `Product-Spec.md`；`/design` 出架构；`/ui` 出设计系统（不写代码）；`/plan` 拆 bite-sized 实施计划；`/dev` 按计划落地。

### 需求迭代（v1.0+）

```
/iterate → /design（如需）→ /ui（含视觉变更时）→ /plan（如需）→ /dev → /verify（可选）→ /ship
```

### 部署发布

```
/ship → /gstack-land-and-deploy → /gstack-canary
```

### 快捷组合

| 组合 | 场景 |
|------|------|
| `/ship` | 一键交付（review + test + wiki + 分支收尾） |
| `/verify` → `/ship` | 全量检查 + 交付 |
| `/fix` → `/test` | 快速修复 + 验证 |

### 任务轻重与分支策略

| 任务类型 | 策略 |
|---------|------|
| **轻型**（文案、小修、配置、少量文档） | 直接在 `main` 上开发 |
| **重型**（新功能、架构调整、重构、复杂 bug、并行派 Agent） | 走 git worktree 隔离分支（放项目内 `.worktrees/`），完成后用 `superpowers:finishing-a-development-branch` 收尾 |

---

## 工具分工说明

### 三层架构

```
┌─────────────────────────────────────────────────┐
│  A 外壳层（本模板）                              │
│  CLAUDE.md + commands + hooks + memory + rules   │
│  → 命令入口、阶段门禁、项目类型建模、中文约束    │
├─────────────────────────────────────────────────┤
│  B 执行内核（superpowers）                       │
│  brainstorming / writing-plans / TDD /           │
│  subagent-driven-development / systematic-       │
│  debugging / code-review / verification          │
├─────────────────────────────────────────────────┤
│  A 记忆/产物层（本模板）                         │
│  Product-Spec.md / CONTEXT.md / docs 文档体系    │
│  + gstack 可选增强 + 项目自带 4 skill / 5 agent  │
└─────────────────────────────────────────────────┘
```

### 各环节工具选择

| 环节 | 主力工具 | 来源 | 降级 / 补充 |
|------|---------|------|------------|
| 需求澄清 | `superpowers:brainstorming` | superpowers | `product-spec-builder` skill（领域问题库） |
| 实施计划 | `superpowers:writing-plans` | superpowers | — |
| 架构设计 | `architect` agent | 模板自带 | `/gstack-autoplan`（可选） |
| 设计系统 | `ui-ux-pro-max` skill + `ui-designer` agent | 模板自带 | — |
| 开发执行 | `superpowers:subagent-driven-development` + `test-driven-development` | superpowers | `dev-builder` skill（脚手架指引） |
| 代码审查 | `/gstack-review` + `/gstack-cso` | gstack | `superpowers:requesting-code-review`（gstack 缺失时） |
| 数据库审查 | `database-reviewer` agent | 模板自带 | — |
| QA 测试 | `/gstack-qa` | gstack | `e2e-testing` skill |
| 调试修复 | `superpowers:systematic-debugging` | superpowers | `/gstack-investigate`（可选） |
| 交付验证 | `superpowers:verification-before-completion` | superpowers | — |
| 文档管理 | `knowledge-manager` skill | 模板自带 | — |
| 记忆管理 | `CONTEXT.md` | 模板自带 | — |
| 交叉验证 | codex CLI | 可选 | — |

### 四个事实源

| 事实源 | 文件 | 职责 |
|--------|------|------|
| 产品事实源 | `Product-Spec.md` | 产品需求唯一权威 |
| 项目状态事实源 | `.claude/memory/CONTEXT.md` | 跨会话状态索引（只存摘要与指针） |
| 决策事实源 | `docs/DECISION_LOG.md` | 架构与技术决策 |
| 过程产物 | `docs/superpowers/specs|plans/` | 设计推演稿、实施计划 |

---

## 文件结构说明

```
project/
├── README.md                        # 本文件
├── CLAUDE.md                        # Claude Code 主工作流（自动加载）
├── SETUP.md                         # 依赖说明 + 安装指引
├── MIGRATION.md                     # v4.0 → v5.0 迁移指引
├── Product-Spec.md                  # 产品需求文档（由 /prd 生成）
│
├── .claude/
│   ├── settings.json                # Hooks 配置（3 个非阻断 hooks）
│   ├── commands/                    # 自定义指令（14 个）
│   ├── rules/                       # 代码规范（含 karpathy.md）
│   ├── agents/                      # architect / code-reviewer / planner / database-reviewer / ui-designer
│   ├── skills/                      # 项目专属 Skills
│   │   ├── product-spec-builder/    # 需求收集领域问题库
│   │   ├── dev-builder/             # 脚手架与项目结构指引
│   │   ├── knowledge-manager/       # 文档沉淀管理
│   │   └── ui-ux-pro-max/           # UI/UX 设计系统
│   ├── hooks/                       # 自动化脚本（全部非阻断）
│   └── memory/CONTEXT.md            # 项目记忆（跨会话持久化）
│
└── docs/                            # 项目文档
    ├── PROJECT_WIKI.md / DECISION_LOG.md / GLOSSARY.md / CHANGELOG.md
    ├── architecture/                # /design 输出
    ├── design-system/               # /ui 输出
    └── superpowers/
        ├── specs/                   # /prd /iterate 的设计推演稿
        └── plans/                   # /plan 的实施计划
```

---

## 常见问题

### `/prd` 等项目指令提示 "Unknown skill"

**原因**：不在项目目录内启动 claude。
**解决**：`cd /path/to/your-project && claude`

### `/prd /plan /dev` 等命令报错或无响应

**原因**：superpowers 插件未安装（🔴 必需依赖）。
**解决**：见[前置环境安装 → 第 1 步](#-第-1-步安装-superpowers必需)。

### 工作流被频繁打断（写文件 / Bash 命令被拦截）

**原因**：ECC 插件（`everything-claude-code`）的阻断式 hooks 仍在生效。
**解决**：`/plugin` → `everything-claude-code` → disable。见[第 2 步](#-第-2-步停用-ecc-插件如已安装)。

### `/gstack-review` 等 gstack 指令不可用

**原因**：gstack 未安装（🟡 推荐，非必需）。
**影响**：`/review` `/test` 自动降级为 superpowers 原生能力，不报错。
**解决**：如需深度增强，见[第 3 步](#-第-3-步安装-gstack推荐)。

### CONTEXT.md 记忆混乱

编辑 `.claude/memory/CONTEXT.md`，将所有字段重置为占位符（保留顶部"事实源说明"注释与字段结构）。

### Hooks 脚本

本模板的 3 个 hooks 全部**非阻断**（只写 stderr 提醒、`exit 0`，从不打断工作流）：
- `on-prompt.js` — 关键词检测，提示 `/iterate`（斜杠命令自动跳过）
- `post-edit.js` — 关键文件变更时打 wiki-needed 标志 + 记录时间戳
- `session-end.js` — 会话结束归档检查 + CONTEXT.md 同步校验

只要本机已安装 Node.js 18+，Windows / macOS / Linux 均可直接运行。

### 新电脑部署清单

1. 安装 Node.js 18+
2. `npm install -g @anthropic-ai/claude-code`
3. 安装 superpowers 插件（🔴 必需）
4. 停用 ECC 插件（如已安装）
5. （推荐）安装 gstack + Bun、ECC-origin 独立 skills
6. （可选）安装 Codex CLI
7. 配置环境变量（`ANTHROPIC_API_KEY`、可选 `OPENAI_API_KEY`）
8. 复制模板到项目目录，重置 CONTEXT.md
9. `cd your-project && claude`

### `settings.local.json` 要不要一起复制

不要。`.claude/settings.local.json` 只存放当前电脑/用户的本地权限和临时配置，不应作为模板分发。

可复制的模板基线文件：`CLAUDE.md`、`SETUP.md`、`MIGRATION.md`、`.claude/settings.json`、`.claude/commands/`、`.claude/hooks/`、`.claude/agents/`、`.claude/skills/`、`.claude/rules/`、`docs/`。
