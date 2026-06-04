# 迭代模式：统一需求变更入口

处理所有类型的需求变更：新增功能、修改功能、删除功能。

**澄清内核**：调用 **`superpowers:brainstorming`** skill 澄清变更内容（逐个追问、给方案带取舍）。澄清深度参考 `.claude/skills/product-spec-builder/SKILL.md` 的迭代模式追问清单。

**外壳职责**：澄清后由本命令外壳直接更新 `Product-Spec.md` 与 `docs/CHANGELOG.md`，不跟随 brainstorming 的 writing-plans 后继链。

**前置动作**：
- 读取 `.claude/memory/CONTEXT.md`（全部内容，用于冲突检测）
- 读取现有 `Product-Spec.md`

---

## 执行流程

### Step 1：接住需求，判断变更类型

直接基于用户描述开始，不重复问"你想要什么"。

| 变更类型 | 判断条件 | 追问深度 |
|---------|---------|---------|
| **重度** | 涉及新 AI 能力 / 核心流程 / 整体布局 / 新增主要模块 | 问到能评估对现有产品的完整影响 |
| **中度** | 现有功能逻辑调整 / 新增子功能 / 局部布局变化 | 问到能回答「具体改成什么样」 |
| **轻度** | 文字 / 样式 / 选项调整 | 确认理解正确即可 |

### Step 2：追问完善

- 每次只问 1-2 个要害问题
- 不接受「大概」「可能」「随便」→ 继续追问
- 用户卡住时：给 2-3 个选项 + 优劣分析，逼选择
- **停止追问的标准**：能直接动手改 Spec，不需要再猜

### Step 3：冲突检测

- 检查新需求是否与现有 Spec 内容冲突
- 冲突时直接指出冲突点 + 给出解决方案 + 让用户选择

### Step 4：更新 Spec

- 直接修改 `Product-Spec.md`
- 保持现有文档结构，只改需要改的部分

### Step 5：记录变更

- 追加到 `docs/CHANGELOG.md`
- 格式参考 `.claude/skills/product-spec-builder/templates/changelog-template.md`

---

## 完成后

**影响评估**，建议下一步指令：
- 视觉 / 设计系统变更（色板 / 字体 / 组件规范）→ `/ui` 更新 `docs/design-system/` → `/plan`（如需）→ `/dev` → `/ship`
- 业务逻辑变更（不涉及视觉）→ `/plan`（如需）→ `/dev` → `/ship`
- 数据模型 / API 变更 → `/design`（如影响前端还要 `/ui`）→ `/plan`（如需）→ `/dev` → `/ship`
- 轻度变更（文字 / 选项）→ 可直接 `/review` 验证后 `/wiki` 记录

更新 `.claude/memory/CONTEXT.md`：
- 上次操作：`/iterate [变更类型]`
- 上次时间
- 核心功能列表（如 Spec 变更影响了功能列表）
- CHANGELOG 条目引用
