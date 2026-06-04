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
