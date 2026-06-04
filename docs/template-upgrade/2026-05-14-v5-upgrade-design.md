# 设计文档:project_template v5.0 升级

> **状态**:待用户复审
> **日期**:2026-05-14
> **作者**:Claude(三方交叉验证:对抗审查子 Agent + codex CLI ×2)

---

## 1. 背景与问题

当前模板(标称 v4.0)整合了 ECC 插件(`everything-claude-code`)和 gstack。使用中的核心痛点:

- **ECC 插件挂载 30+ 个全局阻断式 hooks**,频繁打断工作流。最典型的:
  - `pre:bash:dispatcher` —— 每次 Bash 调用都过质量/tmux/push/GateGuard 检查
  - `pre:edit-write:gateguard-fact-force` —— 拦截每个文件的首次 Edit/Write,强制"先调查"
  - `pre:config-protection`、`pre:write:doc-file-warning`、`post:quality-gate` 等

### 1.1 关键发现(已核实)

1. **痛点根源 = ECC 插件**。模板自带的 3 个 hooks(`on-prompt.js`/`post-edit.js`/`session-end.js`)全部非阻断(只写 stderr、`exit 0`),不打断工作流。
2. **gstack 不是插件**,是装在 `~/.claude/skills/gstack*` 的纯 skills,**零 hooks**,从不打断。
3. **ECC 的"有用能力"已脱离插件独立存在**:`~/.claude/skills/` 下有一批 `origin: ECC` 的独立 skill(`e2e-testing`/`security-review`/`python-patterns`/`golang-patterns`/`tdd-workflow` 等),**不带任何 hook**。
4. 结论:可以"**留能力、停插件**" —— 停用 ECC 插件即消灭全部 30+ hooks,语言知识仍可用。

---

## 2. 评估结论:工作流 A vs 工作流 B

对"当前模板指令流(A)"与"superpowers 原生流(B)"做了 8 维度评分,**两路独立评估(Claude + codex)高度收敛**:

| 维度 | A 指令流 | B superpowers | 谁强 |
|---|---|---|---|
| 与当前 LLM 能力契合度 | 7 | 9 | B |
| 上下文 / token 效率 | 6 | 8–9 | B |
| 防止 LLM 常见错误 | 5–7 | 9 | B |
| 跨会话 / 长项目连续性 | 8–9 | 6–7 | **A** |
| 新手友好 / 学习成本 | 8 | 5 | **A** |
| 工作流自身可维护性 | 5 | 8 | B |
| 灵活性(项目类型) | 8 | 6–7 | **A** |
| 质量保证强度 | 6–8 | 9–10 | B |
| **总分** | **53–58** | **61–63** | **B 综合胜** |

**核心结论**:不是二选一,而是融合。
- **A 不可替代**:跨会话记忆(CONTEXT.md)、命令入口的可发现性、项目类型显式建模、结构化产物约定。
- **B 不可替代**:针对 LLM 失效模式设计的 iron-law 级执行纪律(TDD / verification / HARD-GATE)、subagent 隔离上下文架构、官方维护。

---

## 3. 目标架构:A 外壳(更薄) + B 内核(更深) + A 记忆层(不让位)

| 层 | 提供方 | 职责 |
|---|---|---|
| **外壳层** | A | 命令入口、阶段门禁、项目类型建模、中文输出约束 |
| **执行内核** | B(superpowers) | brainstorming(想清楚)→ writing-plans(拆计划)→ worktree + subagent-driven-development(执行)→ TDD → systematic-debugging → requesting-code-review → verification-before-completion → finishing-a-development-branch |
| **记忆 / 产物层** | A | Product-Spec.md、CONTEXT.md、docs/architecture、docs/design-system、wiki 文档体系 |
| ECC | — | **插件停用**;需要的能力 → 独立 skill + 复制 agent 进项目 |

**一句话边界**:**A 决定"做什么、到哪了、产物放哪",B 决定"怎么把单个任务干扎实"。**

---

## 4. 四个事实源(职责切开,互不覆盖)

| 事实源 | 文件 | 职责 |
|---|---|---|
| 产品事实源 | `Product-Spec.md` | 产品需求唯一权威;A 阶段机门禁 |
| 项目状态事实源 | `.claude/memory/CONTEXT.md` | 跨会话状态索引。**只存**:当前阶段 / 上次操作 / 关键摘要 / 指向哪个 spec·plan / 下一步命令。不承载完整事实 |
| 决策事实源 | `docs/DECISION_LOG.md` | 架构与技术决策 |
| 过程产物 | `docs/superpowers/specs/*.md`、`docs/superpowers/plans/*.md` | 设计推演稿、实施计划。**不反向覆盖 Product-Spec**,除非经同步命令 |
| 长期知识库 | `docs/PROJECT_WIKI.md` 等 | 里程碑归档 |

**衔接规则**:
- brainstorming 完成后,外壳负责生成/更新 `Product-Spec.md`,并写 `CONTEXT.md`(当前阶段 + 最新 spec/plan 路径 + 下一步命令)。
- `/wiki` 时把 specs/plans 中的有效决策沉淀进 `PROJECT_WIKI.md` / `DECISION_LOG.md`。
- worktree 合并前检查 `CONTEXT.md` 与主分支是否冲突;冲突时以主分支为状态基线。

---

## 5. 命令集:15 → 14

| 命令 | 内核 | 产物 | 处理 |
|---|---|---|---|
| `/prd` | **superpowers:brainstorming** + 外壳同步器(product-spec-builder 降为领域问题库 / 模板) | `docs/superpowers/specs/*.md` + `Product-Spec.md` + `CONTEXT.md` | 改造 |
| `/design` | `architect` agent(**复制进项目** `.claude/agents/`)+ 读 spec | `docs/architecture/*` | 减法(去 ECC/gstack 强引用,gstack-autoplan 转可选) |
| `/ui` | `ui-ux-pro-max`(项目自带) | `docs/design-system/*` | 基本不动 |
| `/plan` 🆕 | **superpowers:writing-plans** | `docs/superpowers/plans/*.md` + `CONTEXT.md` | 新增 |
| `/dev` | 重型:`using-git-worktrees` + **subagent-driven-development** + `test-driven-development`;轻型:直接 TDD,主工作区 | 代码 + 测试 + commits | 改造 |
| `/review` | gstack-review/cso(推荐)+ **requesting-code-review** + 独立语言 skill;codex 可选交叉验证 | 审查报告 + `CONTEXT.md` | 减法(去 ECC 语言 agent 引用) |
| `/test` | 独立 `e2e-testing` skill + gstack-qa(推荐) | 测试报告 + `CONTEXT.md` | 减法(去 e2e-runner agent) |
| `/iterate` | brainstorming(澄清)+ 外壳同步 `Product-Spec.md`/`CHANGELOG.md` | 更新 Spec + CHANGELOG + 必要时新 spec/plan | 改造 |
| `/wiki` | `knowledge-manager`(项目自带) | `PROJECT_WIKI` / `DECISION_LOG` / `GLOSSARY` / `CHANGELOG` | 基本不动 |
| `/ship` | `/review` + `/test` + `/wiki` + **finishing-a-development-branch** | 合并 / PR + 版本归档 | 减法 |
| `/verify` | **superpowers:verification-before-completion**(3 行路由薄壳) | 验证报告 | 改写为薄壳 |
| `/fix` | **superpowers:systematic-debugging**(3 行路由薄壳) | 修复 + 根因记录 | 改写为薄壳 |
| `/status` | 纯读 `CONTEXT.md` | 状态面板 | 不动 |
| `/run` | 纯项目逻辑 | 本地启动 | 不动 |

**删除 2 个**:
- `/orchestrate` —— superpowers `subagent-driven-development` + `dispatching-parallel-agents` 原生覆盖,且 `/dev` 已内置调用。
- `/db-review` —— 并入 `/review` 作为一个数据库 checklist 段落。

**保留薄壳的理由**:`/fix` `/verify` 改写成 3–5 行路由薄壳(指向对应 superpowers skill)。命令可发现性是 A 的核心强项(新手友好评分 8),薄壳维护成本≈0。

---

## 6. worktree 策略:引入但不强制

针对"单人开发者 + AI 辅助 + Windows/OneDrive 环境"评估:

**真实收益**:隔离(AI 改错方向可整体丢弃 worktree,不污染 main)、并行(同时开多方案 / 多 Agent)、可丢弃(适合探索性大改)。

**真实成本**:Windows 长路径 / OneDrive 深层嵌套 / 文件锁摩擦;依赖目录多 worktree 重复安装;单人多一个"我在哪个 worktree"的认知负担;CONTEXT.md 跨 worktree 易冲突。

**结论**:
- **重型任务默认 worktree**:新功能、架构调整、重构、复杂 bug、并行派 Agent。
- **轻型任务不用 worktree**:文案、小修、配置、少量文档,直接在 main。
- **Windows/OneDrive 约束**:worktree 放项目内 `.worktrees/` 并加入 `.gitignore`,避免 OneDrive 深层嵌套 + 长路径坑。
- `git-workflow.md` 规则改为:**轻型在 main,重型走 worktree 分支 + `finishing-a-development-branch` 收尾**(不再是"默认单分支")。

---

## 7. 阶段判断机增强

CLAUDE.md §1 初始化协议的进度判断表新增一个中间态:

| 状态 | 判断条件 | 建议指令 |
|---|---|---|
| **brainstorm 已完成,待同步 Spec** 🆕 | 有 `docs/superpowers/specs/*.md` 但无 `Product-Spec.md` | 提示外壳同步出 `Product-Spec.md` |

避免"已完成 brainstorm 但因没 Product-Spec.md 被误判为全新项目"。

---

## 8. CLAUDE.md 精简 + Karpathy 整合

- **精简**:删 ECC agent/命令大表、删 gstack 全表(gstack 改为"可选增强"一节带过)、§5 Skill 映射表瘦身。目标:CLAUDE.md 从 ~250 行降到核心内容。
- **Karpathy 落点**:
  - 全文 → 落为 `.claude/rules/karpathy.md`(rules 目录自动加载)。
  - §2 铁律 → 只保留 Karpathy 的 **4 条铁律式摘要**(先思考再写码 / 简单优先 / 外科手术式改动 / 目标驱动执行),并与现有 7 条铁律去重合并。
  - 根目录 `Karpathy-skill.md` 删除(内容已落入 rules)。
- **claudeMdExcludes 实测**:`settings.json` 现有的 `claudeMdExcludes` glob(`**/rules/common/*` 等)需实测是否真命中,否则"精简"只动了 CLAUDE.md 一个文件,context 没真降。

---

## 9. Hooks:全部非阻断,保留并清理

| Hook | 处理 | 理由 |
|---|---|---|
| `post-edit.js` | **删 lint 建议段**,**保留 `wiki-needed` 标志逻辑** | lint 建议已被 superpowers `verification-before-completion` 覆盖;wiki-needed 是 `/wiki` 自动提醒链的一环,且与 lint 写在同一文件,**删 lint 时勿误删 wiki-needed** |
| `session-end.js` | 保留 | CONTEXT.md 同步校验 = 铁律#4 的落地 |
| `on-prompt.js` | 保留 | `/iterate` 关键词提示,非阻断 |

**原则**:不新增、不引入任何阻断式 hook。非阻断 hook 只"提醒",不"保证";配合 CLAUDE.md 的文字铁律 + 命令内显式步骤来保证执行。

---

## 10. 依赖说明(模板使用前提)

| 依赖 | 层级 | 说明 |
|---|---|---|
| **superpowers 插件** | 🔴 必需 | 命令内核直接引用其 skill。缺失则 `/prd /plan /dev /ship` 等无法工作 |
| **gstack skills**(`~/.claude/skills/gstack*`) | 🟡 推荐 | `/review`(gstack-review/cso)、`/test`(gstack-qa)的深度增强。缺失时降级为 superpowers 原生能力,不报错 |
| **ECC-origin 独立 skills**(`e2e-testing`/`security-review`/`*-patterns` 等) | 🟡 推荐 | `/test`/`/review` 的语言专项知识库。缺失时降级 |
| **codex CLI** | 🟢 可选 | `/review` 内可选交叉验证。缺失则跳过该步 |
| **ECC 插件**(`everything-claude-code`) | ⛔ 必须停用 | 30+ 全局阻断 hooks 的来源。模板**不依赖**它 |
| 项目自带(4 skill + agents + commands + hooks + rules) | ✅ 随模板分发 | 零外部依赖 |

**落地动作**:
1. CLAUDE.md §1 初始化协议新增"**依赖自检**"步骤:会话开始检测 superpowers 是否可用,缺失则明确提示;gstack/codex 缺失只记录不阻断。
2. 模板根目录新增 `SETUP.md`:列明依赖、安装命令、ECC 停用步骤。
3. 模板根目录新增 `MIGRATION.md`:从 v4.0 升级的迁移指引。

---

## 11. 实施附带项

1. **ECC 插件停用** —— 全局操作(非模板文件能完成),写进 `MIGRATION.md`。
2. **复制 agent 进项目** —— `architect`(及按需 `code-reviewer`)的 agent 定义文件复制进 `.claude/agents/`,脱离插件依赖。
3. **升级保留的插件** —— superpowers 升级到最新(当前 cache 内有 5.0.7 与 5.1.0,统一到 5.1.0+)。
4. **清理临时文件** —— 升级过程产生的 `.tmp_codex_*`(已清理)。

---

## 12. 非目标(YAGNI)

- 不引入 superpowers 的 `brainstorming` HARD-GATE / `executing-plans` 强制 worktree 作为**全局强制**(仅在对应命令内按需使用)。
- 不把 `docs/superpowers/specs|plans/` 作为**并行的项目状态系统**(CONTEXT.md 仍是唯一状态事实源)。
- 不重写项目自带 4 skill 的核心逻辑(只做接口适配)。
- 不做与本次升级无关的重构。

---

## 13. 验收标准

- [ ] ECC 插件停用后,模板全部 14 个命令可正常工作(superpowers 必需,gstack/codex 缺失时优雅降级)。
- [ ] CLAUDE.md 精简且无 ECC agent/命令引用;Karpathy 落入 `.claude/rules/karpathy.md`。
- [ ] 4 个事实源职责清晰,CONTEXT.md 不与 specs/plans 重复承载内容。
- [ ] `SETUP.md` / `MIGRATION.md` 存在且依赖说明完整。
- [ ] 3 个 hooks 全部非阻断;`post-edit.js` 删 lint 但保留 wiki-needed。
- [ ] worktree 策略写入 `git-workflow.md`,`.worktrees/` 入 `.gitignore`。
- [ ] 一次端到端走查:`/prd → /design → /plan → /dev → /review → /test → /wiki → /ship` 不报错、产物落到正确位置。
