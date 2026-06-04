# /test：集成 & E2E 测试

执行全量回归测试。整合 gstack 浏览器 QA 能力。

> `/dev` 的单元测试是「边写边测」，`/test` 是「全量回归」，验证模块间协作和完整用户流程。

**前置动作**：
- 确认 `/review` 已通过
- 读取 `.claude/memory/CONTEXT.md` 确认当前功能完成情况

---

## 工具分工

| 层级 | 工具 | 职责 |
|------|------|------|
| E2E 测试 | `e2e-testing` skill（如已安装）+ Playwright | Page Object Model、E2E 用例执行 |
| 浏览器 QA（推荐） | `/gstack-qa`（gstack 可用时） | 浏览器真实 QA + 健康评分 + 自动修复 |
| 语言专项 | `python-testing` / `golang-testing` 等独立 skill（如已安装） | 按技术栈选择 |

---

### 执行内容

**1. 集成测试**（模块间协作）：
- API 端到端测试（请求→处理→响应）
- 数据库操作验证（CRUD 完整性）
- 服务间接口测试

**2. E2E 测试**（Web 项目）：
- 按 `e2e-testing` skill 的 Page Object Model 模式运行 Playwright 测试
- 核心用户流程完整走通
- 边界条件和错误场景

**3. 浏览器 QA**（Web 项目，按 gstack 是否可用）：
- **gstack 可用** → 调用 `/gstack-qa` 执行真实浏览器 QA：8 维度健康评分、发现问题自动修复、报告输出到 `.gstack/qa-reports/`
- **gstack 不可用** → 用 `e2e-testing` skill + Playwright 跑核心流程的可用性/控制台错误检查，不依赖 gstack 健康评分

**4. 回归验证**：
- 确保新功能未破坏已有功能
- 对照 Spec 验证所有功能点

**覆盖率要求**（参见 `.claude/rules/testing.md`）：
- 核心业务逻辑：≥ 80%
- 工具函数：≥ 60%

---

### 测试报告格式

```
总用例数：XX
通过：XX
失败：XX（附失败原因）
覆盖率：XX%
QA 健康评分：XX/100（仅 Web 项目）
```

**门禁**：
- 测试失败 → 返回 `/dev` 修复
- 覆盖率不足 → 补充测试用例
- 全部通过 → 继续 `/wiki`

**完成后必须**：
更新 `.claude/memory/CONTEXT.md`：
- 测试通过率
- 测试覆盖率
- QA 健康评分（Web 项目，gstack 可用时）
- 下一步命令：`/wiki`

**下一步**：→ `/wiki`
