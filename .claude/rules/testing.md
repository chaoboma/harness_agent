# 测试规则

## 覆盖率要求

| 代码类型 | 最低覆盖率 |
|---------|-----------|
| 核心业务逻辑 | ≥ 80% |
| 工具函数 / 辅助模块 | ≥ 60% |
| UI 组件（纯样式） | 豁免 |

## 测试类型

| 类型 | 时机 | 范围 |
|------|------|------|
| 单元测试 | 开发阶段（边写边测） | 每个公共函数 |
| 集成测试 | 测试阶段 | API 端点、模块间交互 |
| E2E 测试 | 测试阶段 | Web 项目完整用户流程 |

## 测试命名规范

```
test_[功能]_[场景]_[预期结果]

# 示例：
test_login_with_valid_credentials_returns_token
test_login_with_invalid_password_raises_unauthorized
test_create_user_with_duplicate_email_returns_conflict
```

## 测试框架

| 语言 | 框架 |
|------|------|
| Python | `pytest` + `pytest-cov` |
| TypeScript | `jest` 或 `vitest` |
| Go | `go test` + `testify` |

## 测试原则

- 测试应独立、可重复，不依赖外部状态
- Mock 外部 API / 数据库（使用测试数据库或 in-memory）
- 每个测试只验证一个行为
- 失败的测试必须修复后才能提交，禁止跳过（skip）未解决的测试

## TDD 工作流

1. 先写测试（RED）
2. 运行测试 — 应该失败
3. 编写最小实现（GREEN）
4. 运行测试 — 应该通过
5. 重构（IMPROVE）
6. 验证覆盖率达标

## 测试失败排查

1. 走 `superpowers:systematic-debugging`（`/fix` 入口）定位根因
2. 检查测试隔离性
3. 验证 Mock 是否正确
4. 修复实现代码，而非测试（除非测试本身有误）
