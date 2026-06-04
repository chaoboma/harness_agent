# /run：本地运行

启动项目本地运行环境。

**执行步骤**：

1. **检测项目类型**（读取根目录特征文件）

2. **安装依赖**：
   - Python：`pip install -r requirements.txt` 或 `pip install -e ".[dev]"`
   - Node.js：`npm install` 或 `pnpm install`
   - Go：`go mod tidy`

3. **环境检查**：
   - 检查 `.env.local` 或 `.env` 是否存在
   - 如缺少环境变量，对照 `.env.example` 提示用户配置
   - 验证必要的 API Key 已设置

4. **启动服务**：
   - Python FastAPI / Uvicorn：检查 `pyproject.toml` 的 `[project.scripts]` 或 `Makefile`，不存在则尝试 `uvicorn main:app --reload`（`app.py`、`src/main.py` 等同理）
   - Django：`python manage.py runserver`
   - Next.js / Node.js：读取 `package.json` 的 `scripts.dev`，执行对应命令（通常 `npm run dev`）
   - Go：检查 `Makefile` 的 `run` 目标，不存在则 `go run ./cmd/...`（或 `go run main.go`）
   - 其他：读取项目 README 或 Makefile 的启动说明

   > **Node.js 生产/后台运行**：如需进程守护，使用 `pm2 start`（需全局安装 `npm install -g pm2`）。

5. **输出运行信息**：
```
✅ 服务已启动

访问地址：http://localhost:PORT
技术栈：[技术栈]
环境变量：[已配置 / 缺少 X 项]

常用操作：
- 停止服务：Ctrl+C
- 查看日志：[日志命令]
```

**完成后必须**：
更新 `.claude/memory/CONTEXT.md`：
- 运行状态
- 访问地址
- 端口号
