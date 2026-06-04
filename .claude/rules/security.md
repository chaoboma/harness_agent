# 安全规则

## 硬编码密钥（零容忍）

禁止在代码中硬编码以下内容：
- API Keys / Access Tokens
- 数据库密码 / 连接字符串
- JWT Secrets / 加密密钥
- 云服务凭证（AWS / GCP / Azure）

**正确做法**：环境变量 + `.env.local`（不提交）+ `.env.example`（提交）

```python
# ❌ 错误
API_KEY = "sk-xxxx"

# ✅ 正确
import os
API_KEY = os.environ.get("API_KEY")
if not API_KEY:
    raise ValueError("API_KEY environment variable is required")
```

## 注入风险

- **SQL 注入**：使用参数化查询，禁止字符串拼接 SQL
- **命令注入**：禁止 `os.system()`，使用 `subprocess.run()` + 参数列表
- **XSS**：转义用户输入，使用框架的安全 API
- **CSRF**：启用 CSRF 保护中间件

## 依赖审计

提交前运行安全扫描：
- Python：`bandit -r src/` + `pip-audit`
- Node.js：`npm audit`
- Go：`govulncheck ./...`

## 敏感信息暴露

- 日志中不得输出密码、Token、用户隐私数据
- API 错误响应不得暴露内部栈信息
- 生产环境禁止启用 debug 模式

## 提交前安全检查清单

- [ ] 所有用户输入已验证
- [ ] 认证/授权已验证
- [ ] 所有端点启用速率限制
- [ ] 错误消息不泄露敏感数据

## 安全响应协议

发现安全问题时：
1. 立即停止
2. 走 `/review` 的安全扫描段（gstack 可用时 `/gstack-cso`；否则 `superpowers:requesting-code-review` 安全维度 + 技术栈静态扫描）
3. 修复关键问题后再继续
4. 轮换任何已暴露的密钥
5. 审查整个代码库中的类似问题
