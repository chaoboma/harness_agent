# /wiki：知识沉淀

执行项目文档整理和知识沉淀。整合 gstack 文档同步能力。

**前置动作**：
- 读取 `.claude/memory/CONTEXT.md` 获取项目全局状态
- 读取 `Product-Spec.md` 获取最新需求信息

**执行**：读取并按照 `.claude/skills/knowledge-manager/SKILL.md` 的流程执行。

---

## 工具分工

| 层级 | 工具 | 职责 |
|------|------|------|
| 文档体系 | `knowledge-manager` skill（项目自带） | PROJECT_WIKI / DECISION_LOG / GLOSSARY / CHANGELOG 整体维护 |
| 代码地图 | `update-codemaps` skill（如已安装） | 生成 `docs/CODEMAPS/` 架构地图 |
| 部署文档 | `/gstack-document-release`（gstack 可用时，部署后调用） | 部署后文档自动对齐 |

---

### 执行步骤

1. **更新 PROJECT_WIKI.md**
   - 同步最新项目状态（版本、进度、技术栈）
   - 更新模块完成情况
   - 添加本次开发的里程碑记录

2. **追加 DECISION_LOG.md**
   - 记录本次开发的关键决策
   - 格式：背景 → 选项 → 决策 → 原因 → 影响

3. **同步 GLOSSARY.md**
   - 添加新引入的技术术语
   - 更新已有术语定义

4. **更新 CHANGELOG.md**
   - 记录版本变更内容（放在 `docs/CHANGELOG.md`）

5. **更新 API 文档**（如有 API 变更）
   - 同步 `docs/api/` 下的接口文档

6. **更新 README.md**（如有重大变化）
   - 同步项目简介、运行方式、环境配置说明

7. **更新代码地图**（可选，重大重构后）
   - 调用 `update-codemaps` 生成 `docs/CODEMAPS/`

---

### 输出

- 更新后的 `docs/PROJECT_WIKI.md`
- 更新后的 `docs/DECISION_LOG.md`
- 更新后的 `docs/GLOSSARY.md`
- 更新后的 `docs/CHANGELOG.md`
- 更新后的 `README.md`（如有变化）
- 项目状态报告

**完成后必须**：
更新 `.claude/memory/CONTEXT.md`：
- 当前版本号
- 里程碑状态
- 下一步命令：`/run`（本地验证）或 `/ship`（完整交付）

**下一步**：→ `/run` 本地验证，或 `/ship` 完整交付
