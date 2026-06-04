# project_template v5.0 升级 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把 AI 辅助开发模板从"ECC 插件 + gstack"重构为"superpowers 内核 + A 记忆外壳",消除 ECC 的 30+ 阻断 hooks。

**Architecture:** A 外壳(命令入口/阶段门禁/项目类型建模) + B 内核(superpowers 执行纪律 skill) + A 记忆层(CONTEXT.md/Product-Spec.md/wiki)。停用 ECC 插件,需要的 agent 复制进项目,语言知识走独立 skill。

**Tech Stack:** Markdown(命令/规则/文档)、Node.js(hooks)、JSON(settings)、Git。无测试框架——"验证"用 grep / 文件存在性检查 / 内容核对。

**依据 spec:** `docs/superpowers/specs/2026-05-14-template-v5-upgrade-design.md`

---

## Task 1: 升级 superpowers 插件 + 复制 ECC agents 进项目

**Files:**
- Copy: ECC plugin agents → `.claude/agents/architect.md`、`.claude/agents/code-reviewer.md`、`.claude/agents/planner.md`、`.claude/agents/database-reviewer.md`

- [ ] **Step 1: 升级 superpowers 插件**

Run:
```bash
ls "C:/Users/wangdantong/.claude/plugins/cache/claude-plugins-official/superpowers/"
```
Expected: 列出 `5.0.7` 和 `5.1.0`(或更新)。若已有 5.1.0+ 则无需操作。若需要从 marketplace 拉新版,在 Claude Code 内用 `/plugin` 更新 `claude-plugins-official` marketplace。本步骤只验证 5.1.0 可用,不强制删旧版。

- [ ] **Step 2: 复制 4 个 ECC agent 定义文件进项目**

Run:
```bash
ECC="C:/Users/wangdantong/.claude/plugins/cache/everything-claude-code/everything-claude-code/2.0.0-rc.1/agents"
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
cp "$ECC/architect.md" .claude/agents/architect.md
cp "$ECC/code-reviewer.md" .claude/agents/code-reviewer.md
cp "$ECC/planner.md" .claude/agents/planner.md
cp "$ECC/database-reviewer.md" .claude/agents/database-reviewer.md
```

- [ ] **Step 3: 验证 agent 文件就位且 frontmatter 完整**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
ls .claude/agents/
head -5 .claude/agents/architect.md
```
Expected: 列出 `architect.md code-reviewer.md database-reviewer.md planner.md ui-designer.md`;`architect.md` 开头是 `---` frontmatter,含 `name: architect`。

- [ ] **Step 4: Commit**

```bash
git add .claude/agents/
git commit -m "chore: 复制 architect/code-reviewer/planner/database-reviewer agent 进项目，脱离 ECC 插件依赖"
```

---

## Task 2: Hooks 清理 — post-edit.js 删 lint 建议、保留 wiki-needed

**Files:**
- Modify: `.claude/hooks/post-edit.js`

- [ ] **Step 1: 重写 post-edit.js,删除 lint 建议 switch 块,保留 wiki-needed 与 last-edit-at 逻辑**

将 `.claude/hooks/post-edit.js` 整个文件替换为:

```javascript
#!/usr/bin/env node
'use strict';

// PostToolUse hook（Edit|MultiEdit|Write|NotebookEdit）
// PostToolUse 的 stdout 不会进入上下文（只进 debug log），所以这里不写 stdout。
// 职责（v5.0 起精简）：
//   1. 当变更命中关键文件（Spec / 架构 / 源码 / 模板控制面）时，打一个
//      wiki-needed 标志，供 session-end.js 提醒用户同步文档
//   2. 记录本次关键编辑的时间戳，供 session-end.js 做 CONTEXT.md 变更校验
// 注：v4.0 的 lint/类型检查建议已移除——交由 superpowers:verification-before-completion 覆盖。

const fs = require('fs');
const path = require('path');

let data = '';

process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => {
  data += chunk;
});

process.stdin.on('end', () => {
  try {
    const input = JSON.parse(data || '{}');
    const filePath = String(input?.tool_input?.file_path || '');

    if (!filePath) {
      process.exit(0);
    }

    const filename = path.basename(filePath);
    const normalizedPath = filePath.replace(/\\/g, '/');
    const normalizedDir = path.dirname(normalizedPath);

    // wiki-needed 触发：Spec / 架构 / 生产代码 / 模板控制面
    const needsWiki =
      filename === 'Product-Spec.md' ||
      filename === 'CLAUDE.md' ||
      /\/docs\/architecture(\/|$)/.test(normalizedDir) ||
      /\/docs(\/|$)/.test(normalizedDir) ||
      /\/(src|app|cmd|internal|pkg|lib)(\/|$)/.test(normalizedDir) ||
      /\/\.claude\/(commands|agents|skills|rules|hooks)(\/|$)/.test(normalizedDir) ||
      /\/\.claude\/settings\.json$/.test(normalizedPath);

    const tmpDir = path.join(__dirname, '..', 'tmp');
    fs.mkdirSync(tmpDir, { recursive: true });

    if (needsWiki) {
      fs.writeFileSync(path.join(tmpDir, 'wiki-needed'), '1');
      fs.writeFileSync(path.join(tmpDir, 'last-edit-at'), String(Date.now()));
    }
  } catch {
    // 静默容错：任何解析或 IO 失败都不应阻断主流程
  }

  process.exit(0);
});
```

- [ ] **Step 2: 验证 lint 建议已删、wiki-needed 逻辑保留**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
grep -c "建议检查" .claude/hooks/post-edit.js
grep -c "wiki-needed" .claude/hooks/post-edit.js
grep -c "last-edit-at" .claude/hooks/post-edit.js
node -e "require('./.claude/hooks/post-edit.js')" < /dev/null
```
Expected: `建议检查` 计数为 `0`;`wiki-needed` ≥ 1;`last-edit-at` ≥ 1;node 执行无报错(进程读空 stdin 后 exit 0)。

- [ ] **Step 3: Commit**

```bash
git add .claude/hooks/post-edit.js
git commit -m "refactor(hooks): post-edit.js 删除 lint 建议，保留 wiki-needed 标志"
```

---

## Task 3: Karpathy 整合 — 落为 rules 文件，删根目录散文件

**Files:**
- Create: `.claude/rules/karpathy.md`
- Delete: `Karpathy-skill.md`(项目根)

- [ ] **Step 1: 创建 `.claude/rules/karpathy.md`**

内容(取自根目录 `Karpathy-skill.md`,去掉"CLAUDE.md 中文版"标题层,改为 rules 文件标题):

```markdown
# Karpathy 编码准则

> 用于减少 LLM 编码常见错误的行为准则。这套准则偏向"谨慎"而非"速度"。琐碎任务自行判断，不必僵化套用。

## 1. 先思考，再写代码

**不要假设。不要藏起困惑。把权衡摆到台面上。**

动手前：
- 显式说出你的假设。不确定就问。
- 存在多种解释时，把它们都列出来 —— 不要默默选一个。
- 如果有更简单的做法，说出来。该顶回去时就顶回去。
- 有不清楚的地方，停下。说清楚是哪里让你困惑，然后问。

## 2. 简单优先

**用解决问题所需的最少代码。不为臆想中的需求多写一行。**

- 不实现用户没要求的功能。
- 不为只用一次的代码做抽象。
- 不加未被要求的"灵活性"或"可配置性"。
- 不为不可能发生的场景写错误处理。
- 如果你写了 200 行而本可以是 50 行，重写。

自问："一个资深工程师会不会觉得这写得太复杂?" 如果会，简化。

## 3. 外科手术式改动

**只动必须动的地方。只清理你自己造成的烂摊子。**

修改已有代码时：
- 不"顺手优化"相邻代码、注释、格式。
- 不重构没坏的东西。
- 匹配现有代码风格，即使你觉得自己会写得不一样。
- 发现无关的死代码，告知一声 —— 不要直接删。

当你的改动产生孤儿时：
- 删掉**因你的改动**而变得未使用的 import / 变量 / 函数。
- 不要删除你改动之前就已经存在的死代码，除非被明确要求。

判断标准：每一行被改动的代码，都应能直接追溯到用户的请求。

## 4. 目标驱动地执行

**定义成功标准。循环，直到验证通过。**

把任务转化为可验证的目标：
- "加个校验" → "为非法输入写测试，然后让它们通过"
- "修这个 bug" → "写一个能复现它的测试，然后让它通过"
- "重构 X" → "确保重构前后测试都通过"

多步任务，先给一个简短计划：
```
1. [步骤] → 验证：[检查项]
2. [步骤] → 验证：[检查项]
```

足够强的成功标准让你能独立循环推进。模糊的标准("能跑就行")会让你不断回头来确认。

---

**这套准则起作用的标志**：diff 里多余改动变少、因过度复杂而返工变少、澄清问题出现在动手之前而不是出错之后。
```

- [ ] **Step 2: 删除根目录 `Karpathy-skill.md`**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
rm Karpathy-skill.md
```

- [ ] **Step 3: 验证**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
test -f .claude/rules/karpathy.md && echo "rules file OK"
test ! -f Karpathy-skill.md && echo "root file removed OK"
grep -c "外科手术式改动" .claude/rules/karpathy.md
```
Expected: 两行 OK；grep 计数 ≥ 1。

- [ ] **Step 4: Commit**

```bash
git add .claude/rules/karpathy.md Karpathy-skill.md
git commit -m "feat(rules): Karpathy 编码准则落为 .claude/rules/karpathy.md，删除根目录散文件"
```

---

## Task 4: git-workflow.md worktree 化 + .gitignore

**Files:**
- Modify: `.claude/rules/git-workflow.md`
- Modify: `.gitignore`

- [ ] **Step 1: 替换 git-workflow.md 的"默认分支策略"章节**

将 `.claude/rules/git-workflow.md` 中 `## 默认分支策略（单分支）` 整节(从该标题到下一个 `## 提交规范` 之前)替换为:

```markdown
## 分支策略（按任务轻重）

v5.0 起不再强制单分支，按任务轻重选择：

| 任务类型 | 策略 |
|---------|------|
| **轻型**：文案、小修、配置、少量文档 | 直接在 `main` 上开发 |
| **重型**：新功能、架构调整、重构、复杂 bug、并行派 Agent | 走 git worktree 隔离分支，完成后用 `superpowers:finishing-a-development-branch` 收尾 |

### 轻型任务

- 开始前同步远端：`git pull origin main`
- 完成后提交并推送：`git add -A && git commit -m "<type>: <description>" && git push origin main`

### 重型任务（worktree）

- 用 `superpowers:using-git-worktrees` skill 创建隔离 worktree。
- **Windows / OneDrive 约束**：worktree 一律放在项目内 `.worktrees/` 目录下（已在 `.gitignore` 排除），避免 OneDrive 深层嵌套与长路径问题。
- 完成后用 `superpowers:finishing-a-development-branch` skill 收尾（验证测试 → 合并 / PR / 保留 / 丢弃）。
- 合并前检查 `.claude/memory/CONTEXT.md` 与主分支是否冲突；冲突时以主分支为状态基线，把 worktree 的新进展摘要合入。
```

- [ ] **Step 2: 在 .gitignore 追加 `.worktrees/`**

在 `.gitignore` 的"Claude Code 会话文件"段落后追加:

```gitignore

# Git worktree（重型任务隔离工作区，本地生成）
.worktrees/
```

- [ ] **Step 3: 验证**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
grep -c "单分支" .claude/rules/git-workflow.md
grep -c "worktree" .claude/rules/git-workflow.md
grep -c ".worktrees/" .gitignore
```
Expected: `单分支` 计数为 `0`（"默认分支策略（单分支）"标题已被替换）；`worktree` ≥ 3；`.worktrees/` 计数 ≥ 1。

- [ ] **Step 4: Commit**

```bash
git add .claude/rules/git-workflow.md .gitignore
git commit -m "feat(rules): 分支策略改为按任务轻重，重型任务走 worktree"
```

---

## Task 5: CONTEXT.md 记忆模型升级

**Files:**
- Modify: `.claude/memory/CONTEXT.md`

- [ ] **Step 1: 在 CONTEXT.md "当前进度"章节补充 spec/plan 指针字段**

将 `.claude/memory/CONTEXT.md` 的 `## 当前进度` 整节替换为:

```markdown
## 当前进度
- 当前阶段：-
- 完成功能：-
- 上次操作：-
- 上次时间：-
- 当前 spec 文档：-（指向 docs/superpowers/specs/*.md，由 /prd /iterate 写入）
- 当前 plan 文档：-（指向 docs/superpowers/plans/*.md，由 /plan 写入）
- 下一步命令：-
```

- [ ] **Step 2: 在 CONTEXT.md 顶部补充"事实源说明"注释**

在 `# 项目上下文记忆` 标题下方插入一行说明:

```markdown
# 项目上下文记忆

> 本文件是**项目状态事实源**：只存"我是谁、做到哪、下一步"的索引与摘要，不承载完整事实。
> 完整事实见：产品→`Product-Spec.md`、决策→`docs/DECISION_LOG.md`、设计推演→`docs/superpowers/specs/`、实施计划→`docs/superpowers/plans/`。
```

- [ ] **Step 3: 验证**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
grep -c "当前 spec 文档" .claude/memory/CONTEXT.md
grep -c "项目状态事实源" .claude/memory/CONTEXT.md
```
Expected: 两个计数均 ≥ 1。

- [ ] **Step 4: Commit**

```bash
git add .claude/memory/CONTEXT.md
git commit -m "feat(memory): CONTEXT.md 补充 spec/plan 指针字段与事实源说明"
```

---

## Task 6: 删除空壳命令 /orchestrate /db-review

**Files:**
- Delete: `.claude/commands/orchestrate.md`
- Delete: `.claude/commands/db-review.md`

- [ ] **Step 1: 删除两个命令文件**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
rm .claude/commands/orchestrate.md .claude/commands/db-review.md
```

- [ ] **Step 2: 验证**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
ls .claude/commands/
```
Expected: 列出 13 个文件:`design.md dev.md fix.md iterate.md prd.md review.md run.md ship.md status.md test.md ui.md verify.md wiki.md`（注:`/plan` 在 Task 7 创建后变 14 个）。无 `orchestrate.md` `db-review.md`。

- [ ] **Step 3: Commit**

```bash
git add .claude/commands/
git commit -m "refactor(commands): 删除 /orchestrate（→subagent-driven-development）与 /db-review（并入 /review）"
```

---

## Task 7: 新增 /plan 命令

**Files:**
- Create: `.claude/commands/plan.md`

- [ ] **Step 1: 创建 `.claude/commands/plan.md`**

```markdown
# /plan：实施计划制定

将设计/架构转化为可逐步执行的 bite-sized 实施计划。

**前置检查**：
- 已有需求与设计：`Product-Spec.md` 存在，且(含前端时)`docs/architecture/` 已就绪
- 读取 `.claude/memory/CONTEXT.md` 获取当前阶段

---

## 执行

调用 **`superpowers:writing-plans`** skill,产出实施计划。

- 计划保存到 `docs/superpowers/plans/YYYY-MM-DD-<feature-name>.md`
- 计划由 bite-sized 任务组成,每步 2-5 分钟、可独立验证
- 计划是**过程产物**,不是项目状态事实源

---

## 完成后必须

更新 `.claude/memory/CONTEXT.md`：
- 当前阶段：计划已就绪
- 当前 plan 文档：`docs/superpowers/plans/<filename>.md`
- 下一步命令：`/dev`

**下一步**：→ `/dev`（执行计划）
```

- [ ] **Step 2: 验证**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
test -f .claude/commands/plan.md && echo "plan.md OK"
grep -c "superpowers:writing-plans" .claude/commands/plan.md
ls .claude/commands/ | wc -l
```
Expected: `plan.md OK`;grep ≥ 1;命令文件总数 `14`。

- [ ] **Step 3: Commit**

```bash
git add .claude/commands/plan.md
git commit -m "feat(commands): 新增 /plan 命令，内核 superpowers:writing-plans"
```

---

## Task 8: /verify + /fix 改写为薄壳

**Files:**
- Modify: `.claude/commands/verify.md`
- Modify: `.claude/commands/fix.md`

- [ ] **Step 1: 整体替换 `.claude/commands/verify.md`**

```markdown
# /verify：交付前质量验证

交付前的代码质量门控检查。

**执行**：调用 **`superpowers:verification-before-completion`** skill。

核心铁律:无新鲜验证证据,不得声称完成。对照本次变更逐项跑真实命令(编译 / 类型检查 / Lint / 测试),读完整输出,确认 exit code,再下结论。

**门禁**：验证失败 → 进入 `/fix` 修复,不得继续 `/ship`。

**完成后**：更新 `.claude/memory/CONTEXT.md` 的"验证结果"。
```

- [ ] **Step 2: 整体替换 `.claude/commands/fix.md`**

```markdown
# /fix：修复构建错误 / 调试

分析并修复构建错误、运行时错误或测试失败。

**执行**：调用 **`superpowers:systematic-debugging`** skill —— 4 阶段系统化调试,先定位根因再改代码,禁止盲目试错。

> 复杂 / 难复现 bug 可改用 `/gstack-investigate`(若 gstack 可用)。

**完成后**：更新 `.claude/memory/CONTEXT.md`:错误类型 / 根因 / 修复状态。

**下一步**：→ `/test` 或 `/verify` 验证修复。
```

- [ ] **Step 3: 验证**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
grep -c "superpowers:verification-before-completion" .claude/commands/verify.md
grep -c "superpowers:systematic-debugging" .claude/commands/fix.md
grep -c "ECC" .claude/commands/fix.md
wc -l .claude/commands/verify.md .claude/commands/fix.md
```
Expected: 两个 superpowers 引用计数 ≥ 1;`fix.md` 中 `ECC` 计数为 `0`;两个文件行数均 < 20。

- [ ] **Step 4: Commit**

```bash
git add .claude/commands/verify.md .claude/commands/fix.md
git commit -m "refactor(commands): /verify /fix 改写为 superpowers skill 路由薄壳"
```

---

## Task 9: 改造 /prd — brainstorming 内核 + 回写 Product-Spec.md

**Files:**
- Modify: `.claude/commands/prd.md`

- [ ] **Step 1: 整体替换 `.claude/commands/prd.md`**

```markdown
# /prd：需求收集

执行产品需求收集流程。

**前置动作**：读取 `.claude/memory/CONTEXT.md` 恢复项目上下文。

---

## 执行

**澄清内核**：调用 **`superpowers:brainstorming`** skill 做需求探索与设计推演——逐个澄清、提 2-3 个方案带取舍、分章节呈现设计、逐节获批。

**领域问题库 / 产物模板**：澄清过程参考 `.claude/skills/product-spec-builder/SKILL.md` 的产品经理追问清单与 Product-Spec 结构。

**产物路径覆盖**（重要,覆盖 brainstorming 默认行为）：
- brainstorming 的设计推演稿照常写到 `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`
- **但最终必须由本命令外壳同步出 `Product-Spec.md`**（项目根，产品事实源）
- **不跟随** brainstorming 的"terminal state = writing-plans"——后继由本模板流程接管(→ `/design`)

---

## 完成后必须

更新 `.claude/memory/CONTEXT.md`：
- 项目名称 / 产品定位 / 目标用户 / 核心功能列表 / AI 能力需求
- 当前 spec 文档：`docs/superpowers/specs/<filename>.md`
- 下一步命令：`/design`

---

## 门禁

- `Product-Spec.md` 未生成 → 禁止进入 `/design`；需求存在歧义 → 继续追问
- `Product-Spec.md` 已生成且无歧义 → 继续 `/design`
```

- [ ] **Step 2: 验证**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
grep -c "superpowers:brainstorming" .claude/commands/prd.md
grep -c "Product-Spec.md" .claude/commands/prd.md
grep -c "writing-plans" .claude/commands/prd.md
```
Expected: `superpowers:brainstorming` ≥ 1;`Product-Spec.md` ≥ 2;`writing-plans` 出现 1 次(在"不跟随"说明里)。

- [ ] **Step 3: Commit**

```bash
git add .claude/commands/prd.md
git commit -m "refactor(commands): /prd 内核改为 superpowers:brainstorming，外壳回写 Product-Spec.md"
```

---

## Task 10: 改造 /dev — worktree + subagent-driven-development + TDD

**Files:**
- Modify: `.claude/commands/dev.md`

- [ ] **Step 1: 整体替换 `.claude/commands/dev.md`**

```markdown
# /dev：开发构建

按计划落地实现。适用于：Python、Go、TypeScript/Next.js、CLI 工具、API 服务、全栈应用。

---

## 前置门禁

1. **Product-Spec.md 必须存在** —— 不存在 → 提示先执行 `/prd`，终止
2. **含前端的项目：`docs/design-system/MASTER.md` 必须存在** —— 不存在 → 提示先执行 `/ui`，终止
3. **读取 `.claude/memory/CONTEXT.md`** 恢复进度;读取 `docs/architecture/`(如存在)
4. **有实施计划优先**：若 `docs/superpowers/plans/` 有对应计划,按计划执行;无则按 `Product-Spec.md` 逐功能实现

---

## 执行

### 任务轻重判断

| 任务类型 | 执行方式 |
|---------|---------|
| **重型**(新功能 / 架构调整 / 重构 / 复杂 bug / 并行开发) | `superpowers:using-git-worktrees` 创建隔离 worktree → `superpowers:subagent-driven-development` 逐任务执行(每任务派新 subagent + 两阶段审查) → `superpowers:finishing-a-development-branch` 收尾 |
| **轻型**(小功能 / 局部调整) | 直接在 main 工作区,按 `superpowers:test-driven-development` 落地 |

### 核心纪律(两种方式都遵守)

- **TDD 铁律**：调用 `superpowers:test-driven-development` —— 先写失败测试,再写最小实现。无失败测试不写生产代码。
- **含前端时**：严格按 `docs/design-system/MASTER.md` 的色板 / 字体 / 组件规范落地,不自行决策视觉。
- 构建失败 → 走 `/fix`(superpowers:systematic-debugging)。
- 落地实现参考 `.claude/skills/dev-builder/SKILL.md` 的脚手架与项目结构指引。

---

## 职责边界

**做**：脚手架初始化、目录结构、业务代码、前端组件落地(读设计规范后)、单元测试、AI 能力集成。
**不做**：❌ 决策视觉风格(→`/ui`) ❌ 新增 Spec 外功能(→`/iterate`) ❌ 架构级决策(→`/design`) ❌ 代码审查(→`/review`)

---

## 完成后必须

更新 `.claude/memory/CONTEXT.md`：
- 已完成功能列表(checkbox 格式) / 当前进度(X/Y) / 技术栈确认
- (含前端时)已实现页面 + 对应设计规范出处
- 下一步命令：`/review`

**下一步**：→ `/review`
```

- [ ] **Step 2: 验证**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
grep -c "superpowers:" .claude/commands/dev.md
grep -c "build-error-resolver\|ECC" .claude/commands/dev.md
grep -c "worktree" .claude/commands/dev.md
```
Expected: `superpowers:` 计数 ≥ 4;`build-error-resolver\|ECC` 计数为 `0`;`worktree` ≥ 2。

- [ ] **Step 3: Commit**

```bash
git add .claude/commands/dev.md
git commit -m "refactor(commands): /dev 内核改为 worktree+subagent-driven-development+TDD，去除 ECC 引用"
```

---

## Task 11: 改造 /iterate — brainstorming 澄清 + 外壳同步

**Files:**
- Modify: `.claude/commands/iterate.md`

- [ ] **Step 1: 替换 `.claude/commands/iterate.md` 的"执行"行与"执行流程"章节**

将文件开头的 `**执行**：读取并按照 ...product-spec-builder/SKILL.md 的**迭代模式**执行。` 一行,替换为:

```markdown
**澄清内核**：调用 **`superpowers:brainstorming`** skill 澄清变更内容（逐个追问、给方案带取舍）。澄清深度参考 `.claude/skills/product-spec-builder/SKILL.md` 的迭代模式追问清单。

**外壳职责**：澄清后由本命令外壳直接更新 `Product-Spec.md` 与 `docs/CHANGELOG.md`，不跟随 brainstorming 的 writing-plans 后继链。
```

其余章节(Step 1~5、冲突检测、影响评估、完成后)保持不变。

- [ ] **Step 2: 验证**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
grep -c "superpowers:brainstorming" .claude/commands/iterate.md
grep -c "Product-Spec.md" .claude/commands/iterate.md
grep -c "CHANGELOG" .claude/commands/iterate.md
```
Expected: `superpowers:brainstorming` ≥ 1;`Product-Spec.md` ≥ 1;`CHANGELOG` ≥ 1。

- [ ] **Step 3: Commit**

```bash
git add .claude/commands/iterate.md
git commit -m "refactor(commands): /iterate 澄清内核改为 superpowers:brainstorming"
```

---

## Task 12: 减法命令 — /design /review /test /ship /ui 去 ECC 引用

**Files:**
- Modify: `.claude/commands/design.md`
- Modify: `.claude/commands/review.md`
- Modify: `.claude/commands/test.md`
- Modify: `.claude/commands/ship.md`
- Modify: `.claude/commands/ui.md`

- [ ] **Step 1: design.md —— 改"工具分工"表，去 ECC 标注、gstack-autoplan 转可选**

将 design.md 的 `## 工具分工` 整表替换为:

```markdown
## 工具分工

| 层级 | 工具 | 职责 |
|------|------|------|
| 系统架构 | `architect` agent（项目自带 `.claude/agents/architect.md`，自动调用） | 系统设计、可扩展性评估 |
| 数据库设计 | `database-reviewer` agent（项目自带，有数据库时调用） | 数据库 Schema 验证 |
| 三层审查（可选） | `/gstack-autoplan`（gstack 可用时） | CEO 范围审查 + 设计审查 + 工程审查 |
```

并将 design.md 中 `**可参考 ECC Skills**（自动加载，无需手动调用）：` 这一行改为 `**可参考 Skills**（如已安装则自动加载）：`，其下的 skill 列表保留。

- [ ] **Step 2: review.md —— 工具分工表去 ECC 语言 agent，并入 /db-review 段落**

将 review.md 的 `## 工具分工` 整表替换为:

```markdown
## 工具分工

| 层级 | 工具 | 职责 |
|------|------|------|
| 代码审查（推荐） | `/gstack-review`（gstack 可用时） | 双模型对抗审查 + Review Army 并行专家审查 |
| 代码审查（基线） | `superpowers:requesting-code-review` | 派独立子 Agent 做 spec 一致性 + 代码质量两阶段审查 |
| 安全审计（推荐） | `/gstack-cso`（gstack 可用时） | OWASP Top 10、STRIDE、密钥考古、供应链审计 |
| 语言专项 | 独立 `*-patterns` skill（如已安装） | 语言惯用法、并发安全等专项检查 |
| 交叉验证（可选） | codex CLI | 独立模型对方案/代码做对抗审查 |
| Spec 一致性 | 内置逻辑 | API 字段 / 功能覆盖 / 未定义功能检查 |

> **选择策略**：gstack 可用 → 默认 gstack-review/cso。gstack 不可用 → 降级用 superpowers:requesting-code-review。
```

将 review.md 的 `### 1. 代码审查` 段落里 `**主审查**：调用 \`/gstack-review\`...` 改为 `**主审查**：gstack 可用时调用 \`/gstack-review\`；否则调用 \`superpowers:requesting-code-review\`。`

在 review.md 的 `### 2. 安全扫描` 之后、`### 输出格式` 之前,插入新段落:

```markdown
### 2.5 数据库审查（有数据库变更时）

本次变更包含数据库 Schema 变更 / 新增表字段 / 迁移脚本时，调用 `database-reviewer` agent（项目自带）做专项审查：
- 字段类型合理性、外键约束完整性、索引策略
- 迁移脚本的可回滚性、数据丢失风险

**门禁**：存在数据丢失风险 → 阻断,先修复。
```

- [ ] **Step 3: test.md —— 工具分工表去 e2e-runner agent**

将 test.md 的 `## 工具分工` 整表替换为:

```markdown
## 工具分工

| 层级 | 工具 | 职责 |
|------|------|------|
| E2E 测试 | `e2e-testing` skill（如已安装）+ Playwright | Page Object Model、E2E 用例执行 |
| 浏览器 QA（推荐） | `/gstack-qa`（gstack 可用时） | 浏览器真实 QA + 健康评分 + 自动修复 |
| 语言专项 | `python-testing` / `golang-testing` 等独立 skill（如已安装） | 按技术栈选择 |
```

并将 test.md 的 `### 执行内容` 中 `**2. E2E 测试**（Web 项目）：` 段落里 `- 调用 \`e2e-runner\` agent 运行 Playwright 测试` 改为 `- 按 \`e2e-testing\` skill 的 Page Object Model 模式运行 Playwright 测试`。
将 `**门禁**` 段落里 `（可用 \`/test-coverage\` 分析缺口）` 删除。

- [ ] **Step 4: ship.md —— 删 /verify 可选前置改为 superpowers 引用，删 Step 1.5 /db-review，Step 4 加 finishing skill**

将 ship.md 的 `## 可选前置：质量验证（\`/verify\`）` 整节替换为:

```markdown
## 可选前置：质量验证（`/verify`）

涉及编译改动、类型调整或新增依赖时，**建议**先执行 `/verify`（内核 `superpowers:verification-before-completion`）。

**门禁**（仅在执行 `/verify` 时生效）：`/verify` 失败 → **停止**，进入 `/fix` 修复，不得继续 `/ship`。
```

删除 ship.md 的 `## Step 1.5：数据库审查（可选，执行 \`/db-review\`）` 整节（数据库审查已并入 `/review` 的 2.5 段）。

将 ship.md 的 `## Step 1：代码审查 + 安全扫描（执行 \`/review\`）` 段落里 `- Python/Go 项目额外调用 ECC 语言专项 agent` 改为 `- 语言专项审查走独立 \`*-patterns\` skill（如已安装）`。

将 ship.md 的 `## Step 4：版本 & 提交` 整节替换为:

```markdown
## Step 4：版本 & 分支收尾

- 版本号递增（如适用）
- 生成 commit message（Conventional Commits）
- **重型任务（worktree 分支）**：调用 `superpowers:finishing-a-development-branch` skill 收尾 —— 验证测试 → 合并 / PR / 保留 / 丢弃
- **轻型任务（main）**：直接 commit + push
```

- [ ] **Step 5: ui.md —— 仅去 ECC 表述（ui.md 无强 ECC 依赖，最小改动）**

ui.md 当前不引用 ECC agent（只用项目自带 `ui-designer` agent）。仅检查并确认无需改动；若文中有 "ECC" 字样则删除该表述。本步骤大概率为空操作，确认即可。

- [ ] **Step 6: 验证全部减法命令**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
grep -rc "ECC" .claude/commands/design.md .claude/commands/review.md .claude/commands/test.md .claude/commands/ship.md .claude/commands/ui.md
grep -c "e2e-runner" .claude/commands/test.md
grep -c "db-review" .claude/commands/ship.md
grep -c "finishing-a-development-branch" .claude/commands/ship.md
grep -c "requesting-code-review" .claude/commands/review.md
grep -c "数据库审查" .claude/commands/review.md
```
Expected: 5 个命令文件的 `ECC` 计数全为 `0`;`e2e-runner` 为 `0`;ship.md 的 `db-review` 为 `0`;`finishing-a-development-branch` ≥ 1;review.md 的 `requesting-code-review` ≥ 1 且 `数据库审查` ≥ 1。

- [ ] **Step 7: Commit**

```bash
git add .claude/commands/design.md .claude/commands/review.md .claude/commands/test.md .claude/commands/ship.md .claude/commands/ui.md
git commit -m "refactor(commands): /design /review /test /ship /ui 去除 ECC 引用，/db-review 并入 /review"
```

---

## Task 13: CLAUDE.md 精简重写

**Files:**
- Modify: `CLAUDE.md`

- [ ] **Step 1: 整体替换 `CLAUDE.md`**

```markdown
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

`/gstack-review`（双模型对抗审查）、`/gstack-cso`（安全审计）、`/gstack-qa`（浏览器 QA）、`/gstack-investigate`（系统化调试）、`/gstack-autoplan`（三层规划审查）、`/gstack-land-and-deploy`、`/gstack-canary`（部署后监控）。gstack 不可用时，对应命令降级为 superpowers 原生能力。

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
```

- [ ] **Step 2: 验证 CLAUDE.md 精简且无 ECC agent 引用**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
wc -l CLAUDE.md
grep -c "ECC 全局\|ECC Agents\|ECC 插件额外提供\|build-error-resolver\|go-build-resolver\|tdd-guide\|e2e-runner\|doc-updater\|refactor-cleaner" CLAUDE.md
grep -c "superpowers" CLAUDE.md
grep -c "依赖自检" CLAUDE.md
grep -c "brainstorm 已完成待同步" CLAUDE.md
grep -c "karpathy.md" CLAUDE.md
```
Expected: 行数 < 240（原 308 行）；ECC agent 引用计数为 `0`；`superpowers` ≥ 8；`依赖自检` ≥ 1；`brainstorm 已完成待同步` ≥ 1；`karpathy.md` ≥ 1。

- [ ] **Step 3: Commit**

```bash
git add CLAUDE.md
git commit -m "refactor: CLAUDE.md 精简重写 — 去 ECC，superpowers 内核，补依赖自检与阶段判断机"
```

---

## Task 14: 创建 SETUP.md + MIGRATION.md

**Files:**
- Create: `SETUP.md`
- Create: `MIGRATION.md`

- [ ] **Step 1: 创建 `SETUP.md`**

```markdown
# SETUP — 模板使用前提

本模板（project_template v5.0）依赖以下环境。**使用前请按层级确认。**

## 🔴 必需

### superpowers 插件
核心命令（`/prd /plan /dev /verify /fix /ship`）的执行内核。

安装：在 Claude Code 内
```
/plugin marketplace add claude-plugins-official
/plugin install superpowers
```
验证：`ls ~/.claude/plugins/cache/claude-plugins-official/superpowers/` 应列出版本目录（5.1.0+）。

## 🟡 推荐（缺失时模板优雅降级，不报错）

### gstack skills
`/review`（gstack-review / gstack-cso）、`/test`（gstack-qa）的深度增强。
安装在 `~/.claude/skills/gstack*`。缺失时 `/review` 降级为 `superpowers:requesting-code-review`。

### ECC-origin 独立 skills
`e2e-testing` / `security-review` / `python-patterns` / `golang-patterns` 等，安装在 `~/.claude/skills/`。
为 `/test` `/review` 提供语言专项知识。缺失时降级。

## 🟢 可选

### codex CLI
`/review` 内的可选交叉验证。缺失则跳过该步。
官方安装器：https://github.com/openai/codex （Windows 安装到 `%LOCALAPPDATA%\OpenAI\Codex\bin\codex.exe`）

## ⛔ 必须停用

### ECC 插件（everything-claude-code）
本模板**不依赖** ECC 插件。ECC 插件挂载 30+ 个全局阻断式 hooks（拦截 Bash / Edit / Write），会频繁打断工作流。
**请在 Claude Code 内停用**：`/plugin` → 找到 `everything-claude-code` → disable。
注：ECC 的有用能力（语言 skill、agent）已通过"独立 skill"和"复制进项目的 agent"保留，停用插件不影响模板功能。

## ✅ 随模板分发（零外部依赖）

`.claude/` 下的 commands / hooks / agents / rules / skills / memory —— 全部随模板,开箱即用。
```

- [ ] **Step 2: 创建 `MIGRATION.md`**

```markdown
# MIGRATION — v4.0 → v5.0 升级指引

## 核心变化

| 方面 | v4.0 | v5.0 |
|------|------|------|
| 执行内核 | ECC agents + gstack | superpowers 执行纪律 skill |
| ECC 插件 | 依赖 | **停用**（去除 30+ 阻断 hooks） |
| 命令数 | 15 | 14（删 `/orchestrate` `/db-review`，增 `/plan`） |
| 分支策略 | 强制单分支 | 按任务轻重：轻型 main / 重型 worktree |
| Karpathy 准则 | 散落根目录 | `.claude/rules/karpathy.md` |
| 记忆系统 | CONTEXT.md | CONTEXT.md（不变，补 spec/plan 指针字段） |

## 升级步骤

1. **停用 ECC 插件**：Claude Code 内 `/plugin` → `everything-claude-code` → disable。这一步消除所有阻断 hooks。
2. **确认 superpowers 已安装**：见 `SETUP.md` 🔴 必需段。
3. **拉取 v5.0 模板文件**：本仓库已含全部 v5.0 文件，无需额外操作。
4. **现有项目迁移**：
   - `CONTEXT.md` 的"当前进度"章节补充 `当前 spec 文档 / 当前 plan 文档 / 下一步命令` 三个字段（参考 `.claude/memory/CONTEXT.md` 模板）。
   - 历史 `Product-Spec.md` 无需改动，继续作为产品事实源。

## 命令变化对照

| v4.0 | v5.0 |
|------|------|
| `/orchestrate` | 删除 → 直接用 `superpowers:subagent-driven-development` |
| `/db-review` | 删除 → 并入 `/review` 的"数据库审查"段落 |
| （无） | 新增 `/plan` → `superpowers:writing-plans` |
| `/fix` `/verify` | 改为 superpowers skill 路由薄壳 |
| `/prd` `/iterate` | 澄清内核改为 `superpowers:brainstorming` |
| `/dev` | 重型任务改为 worktree + `subagent-driven-development` + TDD |

## 不兼容点

- v4.0 流程图里的 `/orchestrate` `/db-review` 不再存在。
- v4.0 依赖 ECC 的 `/tdd /checkpoint /learn /sessions /update-codemaps` 等命令随 ECC 插件停用而不可用；如确需，可在 `~/.claude/skills/` 保留对应独立 skill 单独调用。
```

- [ ] **Step 3: 验证**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
test -f SETUP.md && test -f MIGRATION.md && echo "docs OK"
grep -c "superpowers" SETUP.md
grep -c "停用 ECC" MIGRATION.md
```
Expected: `docs OK`;`superpowers` ≥ 2;`停用 ECC` ≥ 1。

- [ ] **Step 4: Commit**

```bash
git add SETUP.md MIGRATION.md
git commit -m "docs: 新增 SETUP.md（依赖说明）与 MIGRATION.md（v4→v5 迁移指引）"
```

---

## Task 15: settings.json claudeMdExcludes 实测与修正

**Files:**
- Modify: `.claude/settings.json`（视实测结果而定）

- [ ] **Step 1: 实测当前 claudeMdExcludes 是否命中**

检查 `.claude/settings.json` 的 `claudeMdExcludes` 当前值:
```json
"claudeMdExcludes": [
  "**/rules/common/coding-style.md",
  "**/rules/common/git-workflow.md",
  "**/rules/common/security.md",
  "**/rules/common/testing.md",
  "**/rules/zh/**"
]
```
观察:本项目 `.claude/rules/` 下的文件是 `coding-style.md` `git-workflow.md` `language.md` `security.md` `testing.md` `karpathy.md`（karpathy.md 为 Task 3 新增），**不在 `rules/common/` 子目录**。当前 glob `**/rules/common/*` 针对的是用户级 `~/.claude/rules/common/`，与项目 `.claude/rules/` 无关。

结论:`claudeMdExcludes` 当前配置与本项目 rules 无关，是为排除**用户级**全局 rules 注入而设。**保持原样即可**——它不影响项目 rules，项目 rules（含新增 karpathy.md）应当被加载。

- [ ] **Step 2: 确认 settings.json 无需改动（除非实测发现项目 rules 被异常排除）**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
cat .claude/settings.json | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{const j=JSON.parse(d);console.log('claudeMdExcludes:',JSON.stringify(j.claudeMdExcludes));console.log('hooks keys:',Object.keys(j.hooks||{}))})"
```
Expected: 打印出 claudeMdExcludes 数组与 hooks 的三个 key（`Stop` `PostToolUse` `UserPromptSubmit`），JSON 合法。

> 说明:本 Task 经实测确认 settings.json 无需改动。若执行者实测发现项目 `.claude/rules/karpathy.md` 未被加载（在新会话的 system reminder 里看不到），再排查 glob;否则跳过 Step 3。

- [ ] **Step 3:（条件触发）若实测发现项目 rules 被异常排除，修正 glob**

仅当 Step 2 实测异常时执行:把误命中项目 rules 的 glob 改窄（例如限定为 `~/.claude/rules/...` 绝对前缀或更精确的相对路径）。否则本步骤跳过，无 commit。

---

## Task 16: 端到端走查验收

**Files:**（只读验证，无修改）

- [ ] **Step 1: 命令集完整性检查**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
ls .claude/commands/ | sort
ls .claude/commands/ | wc -l
```
Expected: 14 个文件:`design.md dev.md fix.md iterate.md plan.md prd.md review.md run.md ship.md status.md test.md ui.md verify.md wiki.md`。无 `orchestrate.md` `db-review.md`。

- [ ] **Step 2: 全局无残留 ECC agent 引用**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
grep -rn "build-error-resolver\|go-build-resolver\|tdd-guide agent\|e2e-runner\|doc-updater\|refactor-cleaner\|ECC 全局\|ECC Agents" CLAUDE.md .claude/commands/ || echo "NO ECC AGENT REFS — OK"
```
Expected: 输出 `NO ECC AGENT REFS — OK`。

- [ ] **Step 3: 关键文件就位检查**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
for f in SETUP.md MIGRATION.md .claude/rules/karpathy.md .claude/commands/plan.md \
  .claude/agents/architect.md .claude/agents/code-reviewer.md \
  .claude/agents/planner.md .claude/agents/database-reviewer.md \
  docs/superpowers/specs/2026-05-14-template-v5-upgrade-design.md; do
  test -f "$f" && echo "OK  $f" || echo "MISSING  $f"
done
test ! -f Karpathy-skill.md && echo "OK  Karpathy-skill.md removed"
```
Expected: 全部 `OK`，无 `MISSING`。

- [ ] **Step 4: hooks 全部非阻断 + 语法正确**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
for h in on-prompt post-edit session-end; do
  node -c ".claude/hooks/$h.js" && echo "OK syntax $h.js"
done
grep -rc "exit(2)\|process.exitCode = 2" .claude/hooks/ || echo "NO BLOCKING EXIT — OK"
```
Expected: 三个 hooks 语法 OK;无 `exit(2)`（非阻断）。

- [ ] **Step 5: superpowers 内核引用自检**

Run:
```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
grep -rl "superpowers:" .claude/commands/ CLAUDE.md
```
Expected: 至少列出 `prd.md dev.md plan.md verify.md fix.md iterate.md review.md ship.md CLAUDE.md`。

- [ ] **Step 6: 走查 §3 流程文档与命令文件一致性**

人工核对：CLAUDE.md §3 标准流程 `/prd → /design → /ui → /plan → /dev → /review → /test → /wiki → /run` 中每个命令的 `.claude/commands/*.md` 都存在，且每个命令文件的"下一步"指向与 §3 流程一致。发现不一致 → 修正对应命令文件的"下一步"行。

- [ ] **Step 7: 最终 Commit（如 Step 6 有修正）**

```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
git add -A
git status
# 若 Step 6 有修正：
git commit -m "fix(commands): 对齐 §3 流程与各命令的下一步指向"
# 若无修正则跳过 commit
```

- [ ] **Step 8: 推送**

```bash
cd "d:/OneDrive/AI_dev/project_template_CC_v5.0"
git log --oneline -16
git push origin main
```
Expected: 看到本次升级的 ~15 个 commit;push 成功。

---

## 实施完成标准

- [ ] ECC agent 引用全清除（Task 16 Step 2 输出 OK）
- [ ] 14 个命令文件就位，无 `/orchestrate` `/db-review`
- [ ] CLAUDE.md < 240 行，含依赖自检 + brainstorm 中间态
- [ ] `SETUP.md` / `MIGRATION.md` / `.claude/rules/karpathy.md` 就位，根目录 `Karpathy-skill.md` 已删
- [ ] 4 个 ECC agent 复制进 `.claude/agents/`
- [ ] 3 个 hooks 非阻断、语法正确，`post-edit.js` 删 lint 留 wiki-needed
- [ ] `git-workflow.md` worktree 化，`.gitignore` 含 `.worktrees/`
- [ ] 全部变更已 commit 并 push
