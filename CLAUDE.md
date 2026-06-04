# 通用项目开发模板 v5.0

> 每次会话开始时，自动执行 **§1 初始化协议**。
> 架构：A 外壳（命令入口/阶段门禁）+ B 内核（superpowers 执行纪律）+ A 记忆层（CONTEXT.md/Product-Spec.md/wiki）。

---

## §1 初始化协议

按顺序执行：

**① 依赖自检**：
- 检测 `superpowers` 插件是否可用（🔴 必需）。不可用 → 明确提示用户："本模板核心命令依赖 superpowers 插件，请先安装。详见 `SETUP.md`。"
- 检测 `gstack` skills / `codex` CLI（🟡🟢 可选）。不可用只记录，不阻断。

**② 读取项目记忆**：读取 `.claude/memory/CONTEXT.md`
- 字段全为初始占位符 → 全新项目
- 字段已填充 → 恢复项目上下文
- 每次回复前叫我"老大"

**③ 检测技术栈**（扫描根目录特征文件）：

| 特征文件 | 技术栈 |
|---------|--------|
| `pyproject.toml` / `requirements.txt` | Python |
| `manage.py` | Django |
| `package.json` | TypeScript / JavaScript |
| `go.mod` | Go |
| `pom.xml` / `build.gradle` | Java / Spring Boot |
| 无特征文件 | 询问用户 |

**④ 判断项目进度**：

| 状态 | 判断条件 | 建议指令 |
|------|---------|---------|
| 全新项目 | 无 `Product-Spec.md`、无 `docs/superpowers/specs/` | `/prd` |
| brainstorm 已完成待同步 | 有 `docs/superpowers/specs/*.md` 但无 `Product-Spec.md` | 提示外壳同步出 `Product-Spec.md` |
| 需求完成 | 有 `Product-Spec.md`，无 `docs/architecture/` | `/design` |
| 架构完成（含前端） | 有 architecture，无 `docs/design-system/` | `/ui` |
| 架构完成（纯后端）或设计系统完成 | 有 architecture（必要时已有 design-system），无 plan | `/plan` |
| 计划就绪 | 有 `docs/superpowers/plans/`，无代码 | `/dev` |
| 开发中 | 有代码，有未完成功能 | `/status` 查看进度 |
| 可运行 | 代码完整，测试通过 | `/run` 或 `/ship` |

**⑤ 输出欢迎语**：

> "说说你想做什么。我不聊理想，只聊产品。`/help` 查看所有指令。"

---

## §2 全局铁律 (Iron Laws)

违反任意一条，视为阻断性问题。

1. **Spec 先行**：禁止未更新 `Product-Spec.md` 直接修改功能代码。
2. **先思考再写码**：显式说出假设、列出多种解释、有困惑先问（详见 `.claude/rules/karpathy.md`）。
3. **简单优先 + 外科手术式改动**：用最少代码解决问题；只动必须动的；不"顺手"重构无关代码（详见 `.claude/rules/karpathy.md`）。
4. **TDD**：核心业务逻辑覆盖率 ≥ 80%，工具函数 ≥ 60%。无失败测试不写生产代码（`superpowers:test-driven-development`）。
5. **验证后才声称完成**：无新鲜验证证据，不得声称"完成/通过/修复"（`superpowers:verification-before-completion`）。
6. **零容忍构建**：禁止提交 `console.log` / `print()` 调试、无期限 `TODO`、硬编码密钥。
7. **记忆守恒**：每条指令完成后立即更新 `.claude/memory/CONTEXT.md`（`session-end.js` 校验 mtime）。
8. **知识守恒**：里程碑完成后调用 `knowledge-manager` skill 沉淀文档。

---

## §3 开发流程

### 标准流程（0 → 1）

**含前端的项目**：
```
/prd → /design → /ui → /plan → /dev → /review → /test → /wiki → /run
```

**纯后端 / CLI / API 服务**：
```
/prd → /design → /plan → /dev → /review → /test → /wiki → /run
```

> **关键原则**：`/prd` 用 brainstorming 想清楚需求并回写 `Product-Spec.md`；`/design` 出架构；`/ui` 出设计系统；`/plan` 拆 bite-sized 实施计划；`/dev` 按计划落地。

### 迭代流程（v1.0 之后）

```
/iterate → /design（如需）→ /ui（涉及视觉变更时）→ /plan（如需）→ /dev → /verify（可选）→ /ship
```

### 快捷组合

| 组合 | 等价于 | 场景 |
|------|--------|------|
| `/ship` | `/review` + `/test` + `/wiki` + 分支收尾 | 一键交付 |
| `/verify` → `/ship` | 质量验证 + 一键交付 | 需要编译/类型/Lint 全检时 |
| `/fix` → `/test` | 修复 + 验证 | 快速修复 |

---

## §4 指令参考

| 指令 | 阶段 | 内核 | 说明 |
|------|------|------|------|
| `/prd` | 需求收集 | `superpowers:brainstorming` + 外壳同步器 | 产出 `docs/superpowers/specs/*` + `Product-Spec.md` |
| `/design` | 架构设计 | `architect` agent（项目自带） | 产出 `docs/architecture/` |
| `/ui` | UI/UX 设计系统 | `ui-ux-pro-max` skill + `ui-designer` agent | 产出 `docs/design-system/` |
| `/plan` | 实施计划 | `superpowers:writing-plans` | 产出 `docs/superpowers/plans/*` |
| `/dev` | 开发构建 | 重型:worktree+`subagent-driven-development`+TDD;轻型:直接 TDD | 代码 + 测试 + commits |
| `/review` | 代码审查 + 安全扫描 | `/gstack-review`+`/gstack-cso`（推荐）/ `superpowers:requesting-code-review`（基线） | 审查报告 |
| `/test` | 集成 & E2E 测试 | `e2e-testing` skill + `/gstack-qa`（推荐） | 测试报告 |
| `/verify` | 交付前质量验证 | `superpowers:verification-before-completion` | 验证报告 |
| `/wiki` | 知识沉淀 | `knowledge-manager` skill | 更新 `docs/` 全部文档 |
| `/ship` | 一键交付 | `/review`→`/test`→`/wiki`+`finishing-a-development-branch` | 完整交付 |
| `/iterate` | 迭代入口 | `superpowers:brainstorming` + 外壳同步器 | 更新 `Product-Spec.md` + `CHANGELOG.md` |
| `/fix` | 修复 / 调试 | `superpowers:systematic-debugging` | 根因定位 + 修复 |
| `/status` | 任意时刻 | 纯读 `CONTEXT.md` | 显示当前进度 |
| `/run` | 本地运行 | 纯项目逻辑 | 安装依赖 + 启动服务 |

### superpowers 内核 skill（B 层，命令内点名调用）

`brainstorming` / `writing-plans` / `subagent-driven-development` / `test-driven-development` / `systematic-debugging` / `requesting-code-review` / `verification-before-completion` / `using-git-worktrees` / `finishing-a-development-branch` / `dispatching-parallel-agents`

### gstack 可选增强（gstack 可用时）

`/gstack-review`（双模型对抗审查）、`/gstack-cso`（安全审计）、`/gstack-qa`（浏览器 QA）、`/gstack-investigate`（系统化调试）、`/gstack-autoplan`（三层规划审查）、`/gstack-document-release`（部署后文档对齐）、`/gstack-land-and-deploy`、`/gstack-canary`（部署后监控）。gstack 不可用时，对应命令降级为 superpowers 原生能力。

---

## §5 Skill / Agent 映射

| 触发指令 | Skill / Agent | 来源 |
|---------|--------------|------|
| `/prd` `/iterate` | `superpowers:brainstorming` + `product-spec-builder`（领域问题库） | superpowers + 项目内置 |
| `/design` | `architect` agent | 项目内置（`.claude/agents/`） |
| `/ui` | `ui-ux-pro-max` skill + `ui-designer` agent | 项目内置 |
| `/plan` | `superpowers:writing-plans` | superpowers |
| `/dev` | `superpowers:subagent-driven-development` + `test-driven-development` + `using-git-worktrees`;`dev-builder`（脚手架指引） | superpowers + 项目内置 |
| `/review` | `/gstack-review` + `/gstack-cso` / `superpowers:requesting-code-review`;`code-reviewer` `database-reviewer` agent | gstack / superpowers + 项目内置 |
| `/test` | `e2e-testing` skill + `/gstack-qa` | 独立 skill + gstack |
| `/verify` | `superpowers:verification-before-completion` | superpowers |
| `/fix` | `superpowers:systematic-debugging` | superpowers |
| `/wiki` | `knowledge-manager` skill | 项目内置 |

**技术栈专项 skill**（如已安装则 `/dev` `/review` `/test` 自动参考）：
`python-patterns` / `django-patterns` / `frontend-patterns` / `golang-patterns` / `python-testing` / `golang-testing` 等。

---

## §6 记忆管理

**文件**：`.claude/memory/CONTEXT.md` —— 项目状态事实源（只存索引与摘要）。

**四个事实源**：产品→`Product-Spec.md`；状态→`CONTEXT.md`；决策→`docs/DECISION_LOG.md`；过程产物→`docs/superpowers/specs|plans/`。

**读取时机**：会话开始 / 每条指令执行前 / `/iterate` 启动时。

**写入时机**：每条指令完成后，只更新有变化的字段。时间戳 `YYYY-MM-DDTHH:mm`；功能用 `- [x]` / `- [ ]`；记录"当前 spec/plan 文档"指针与"下一步命令"。

---

## §7 文件结构

```
project/
├── CLAUDE.md                        # 主工作流（本文件）
├── Product-Spec.md                  # 产品需求文档（/prd 生成）
├── SETUP.md                         # 依赖说明 + 安装指引
├── MIGRATION.md                     # v4.0 → v5.0 迁移指引
├── README.md
├── .claude/
│   ├── settings.json
│   ├── commands/                    # 14 个自定义指令
│   ├── hooks/                       # 3 个非阻断 hooks
│   ├── agents/                      # architect / code-reviewer / planner / database-reviewer / ui-designer
│   ├── rules/                       # 项目规则（含 karpathy.md）
│   ├── skills/                      # product-spec-builder / dev-builder / knowledge-manager / ui-ux-pro-max
│   └── memory/CONTEXT.md            # 项目记忆
└── docs/
    ├── PROJECT_WIKI.md / DECISION_LOG.md / GLOSSARY.md / CHANGELOG.md
    ├── architecture/                # /design 输出
    ├── design-system/               # /ui 输出
    └── superpowers/
        ├── specs/                   # /prd /iterate 的设计推演稿
        └── plans/                   # /plan 的实施计划
```

---

## §8 迭代模式

统一入口：`/iterate`。

**触发方式**：手动 `/iterate`，或关键词自动识别（`on-prompt.js` 提示）。

**迭代铁律**：
1. Spec 先更新，禁止直接改代码。
2. 新需求与现有 Spec 冲突时先解决冲突。
3. 所有变更记录到 `docs/CHANGELOG.md`。
4. 影响评估：视觉变更 → `/ui` → `/dev`；业务逻辑变更 → `/dev`；数据模型/API 变更 → `/design` → `/dev`。

---

## §9 依赖

| 依赖 | 层级 | 缺失影响 |
|------|------|---------|
| `superpowers` 插件 | 🔴 必需 | `/prd /plan /dev /verify /fix /ship` 等无法工作 |
| `gstack` skills | 🟡 推荐 | `/review` `/test` 降级为 superpowers 原生能力 |
| ECC-origin 独立 skills（`e2e-testing` 等） | 🟡 推荐 | 语言专项知识降级 |
| `codex` CLI | 🟢 可选 | `/review` 跳过交叉验证 |
| ECC 插件 | ⛔ 须停用 | 30+ 阻断 hooks 来源，模板不依赖 |

详见 `SETUP.md`。
