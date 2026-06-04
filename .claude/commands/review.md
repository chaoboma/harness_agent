# /review：代码审查 + 安全扫描

执行一体化代码审查与安全扫描。gstack 可用时用其双模型对抗审查，否则走 superpowers 原生审查。

**前置动作**：
- 读取变更的代码文件（`git diff` 获取变更范围）
- 读取 `Product-Spec.md`（用于 Spec 一致性检查）
- 读取 `.claude/rules/`（项目规则）

---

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

---

### 1. 代码审查

**主审查（二选一，按 gstack 是否可用）**：
- **gstack 可用** → 调用 `/gstack-review`：双模型对抗审查 + Review Army 并行专家审查，自动生成修复建议
- **gstack 不可用** → 调用 `superpowers:requesting-code-review`：派独立子 Agent 做 spec 一致性 + 代码质量两阶段审查
- 项目自带 `code-reviewer` agent 可作为语言无关的补充审查（任意路径都可叠加）

**静态分析**（根据技术栈选择）：
- Python：`ruff src/` + `mypy src/`
- TypeScript：`eslint .` + `tsc --noEmit`
- Go：`golangci-lint run`

**Spec 一致性检查**：
- API 返回字段与 Spec 定义是否一致？
- 功能实现是否覆盖 Spec 中的所有要求？
- 是否有 Spec 未定义的功能被引入？

---

### 2. 安全扫描

**主扫描（按 gstack 是否可用）**：
- **gstack 可用** → 调用 `/gstack-cso`：14 阶段安全审计（OWASP Top 10、STRIDE 威胁建模、密钥考古、供应链安全）
- **gstack 不可用** → 走基线安全检查：`superpowers:requesting-code-review` 的安全维度 + 下方技术栈静态扫描 + 对照 `.claude/rules/security.md` 清单逐项核对

**技术栈静态扫描**（始终执行）：
- Python：`bandit -r src/` + `pip-audit`
- Node.js：`npm audit`
- Go：`govulncheck ./...`

---

### 2.5 数据库审查（有数据库变更时）

本次变更包含数据库 Schema 变更 / 新增表字段 / 迁移脚本时，调用 `database-reviewer` agent（项目自带）做专项审查：
- 字段类型合理性、外键约束完整性、索引策略
- 迁移脚本的可回滚性、数据丢失风险

**门禁**：存在数据丢失风险 → 阻断,先修复。

---

### 输出格式

```
❌ 严重（阻断）：[必须修复后才能继续]
⚠️  警告（建议）：[推荐修复]
💡 建议（可选）：[优化项]
```

**门禁**：
- 存在 ❌ 严重问题 → 返回 `/dev` 修复，不得继续
- 仅 ⚠️ 警告 → 可继续，但需记录

**完成后必须**：
更新 `.claude/memory/CONTEXT.md`：
- 最近审查结果（通过/未通过 + 主要问题）
- 安全扫描结果
- 下一步命令：`/test`

> 如需编译/类型/Lint 全量验证，可在 review 后运行 `/verify`。

**下一步**：→ `/test`
