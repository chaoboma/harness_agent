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
| **重型**(新功能 / 架构调整 / 重构 / 复杂 bug / 并行开发) | `superpowers:using-git-worktrees` 创建隔离 worktree → `superpowers:subagent-driven-development` 逐任务执行(每任务派新 subagent + 两阶段审查)。**worktree 分支保留**,不在 `/dev` 收尾,分支收尾交给 `/ship`。 |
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
