# /ship：一键交付流程

按顺序执行 `/review` → `/test` → `/wiki`，完成完整交付。整合 gstack 交付管线（v0.14.3+ 含 scope drift 检测）。

> 各步骤的详细执行内容见对应命令文件（review.md / test.md / wiki.md）。
> 如需编译/类型/Lint 全量验证，可在 `/ship` 前先运行 `/verify`。

---

## 可选前置：质量验证（`/verify`）

涉及编译改动、类型调整或新增依赖时，**建议**先执行 `/verify`（内核 `superpowers:verification-before-completion`）。

**门禁**（仅在执行 `/verify` 时生效）：`/verify` 失败 → **停止**，进入 `/fix` 修复，不得继续 `/ship`。

---

## Step 1：代码审查 + 安全扫描（执行 `/review`）

- gstack 可用时调用 `/gstack-review` + `/gstack-cso`；否则用 `superpowers:requesting-code-review`
- 语言专项审查走独立 `*-patterns` skill（如已安装）
- 有数据库变更时,`/review` 内含数据库审查段
- 检查 Spec 一致性

**门禁**：存在 ❌ 严重问题 → **停止，返回修复**，不得继续 /ship

---

## Step 2：集成 & E2E 测试（执行 `/test`）

- 运行集成测试
- 运行 E2E 测试（Web 项目，`e2e-testing` skill + Playwright）
- gstack 可用时运行 `/gstack-qa` 浏览器 QA（Web 项目）
- 验证覆盖率达标（核心逻辑 ≥ 80%）

**门禁**：测试失败 → **停止，返回修复**

---

## Step 3：知识沉淀（执行 `/wiki`）

- 更新 `docs/PROJECT_WIKI.md`
- 追加 `docs/DECISION_LOG.md`
- 同步 `docs/GLOSSARY.md`
- 更新 `docs/CHANGELOG.md`
- 更新 `README.md`（如有变化）
- 更新 API 文档（如有变化）

---

## Step 4：版本 & 分支收尾

- 版本号递增（如适用）
- 生成 commit message（Conventional Commits）
- **重型任务（worktree 分支）**：调用 `superpowers:finishing-a-development-branch` skill 收尾 —— 验证测试 → 合并 / PR / 保留 / 丢弃
- **轻型任务（main）**：直接 commit + push

---

## 完成

更新 `.claude/memory/CONTEXT.md`：
- 审查结果、测试覆盖率、版本号、里程碑状态

输出交付摘要：
```
✅ /ship 完成

审查结果：通过（X 项建议）
安全审计：通过（gstack-cso）
测试覆盖：XX%（X/X 通过）
QA 健康评分：XX/100（Web 项目）
文档已更新：PROJECT_WIKI.md / DECISION_LOG.md / CHANGELOG.md
当前版本：vX.X.X
```

---

## 部署扩展（可选）

交付完成后，如需部署到生产环境：
- `/gstack-land-and-deploy`：合并 + 部署 + 验证生产健康
- `/gstack-canary`：部署后监控（错误率、性能回归）
