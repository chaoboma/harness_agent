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
