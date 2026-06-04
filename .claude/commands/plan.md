# /plan：实施计划制定

将设计/架构转化为可逐步执行的 bite-sized 实施计划。

**前置检查**：
- `Product-Spec.md` 存在
- `docs/architecture/` 已就绪
- **含前端的项目**：`docs/design-system/MASTER.md` 必须存在 —— 不存在 → 提示先执行 `/ui`，终止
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
