#!/usr/bin/env node
'use strict';

// Stop hook
// 职责：
//   1. 消费 stdin（Claude Code 会发 JSON 事件；Windows 不读可能导致管道阻塞）
//   2. 若本会话有关键编辑，提醒同步 wiki + 校验 CONTEXT.md 是否更新
//   3. 仅 stderr 输出，不阻断（exit 0）

const fs = require('fs');
const path = require('path');

const tmpDir = path.join(__dirname, '..', 'tmp');
const wikiFlag = path.join(tmpDir, 'wiki-needed');
const lastEditFlag = path.join(tmpDir, 'last-edit-at');
const contextPath = path.join(__dirname, '..', 'memory', 'CONTEXT.md');

let data = '';

process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => {
  data += chunk;
});

process.stdin.on('end', () => {
  try {
    runChecks();
  } catch {
    // 静默容错
  }
  process.exit(0);
});

// Windows 下某些场景 stdin 可能无数据直接关闭，补一层防御
process.stdin.on('error', () => {
  try {
    runChecks();
  } catch {}
  process.exit(0);
});

function runChecks() {
  const hasWikiFlag = fs.existsSync(wikiFlag);
  const hasEditFlag = fs.existsSync(lastEditFlag);

  // 清理标志文件，避免下次会话残留
  try {
    if (hasWikiFlag) fs.rmSync(wikiFlag, { force: true });
  } catch {}

  if (hasWikiFlag) {
    process.stderr.write('[AutoWiki] 本次会话检测到需求 / 架构 / 源码 / 模板控制面变更，建议完成文档同步：\n');
    process.stderr.write('  1. 更新 docs/PROJECT_WIKI.md\n');
    process.stderr.write('  2. 更新 docs/CHANGELOG.md\n');
    process.stderr.write('  3. 如有架构决策，追加 docs/DECISION_LOG.md\n');
    process.stderr.write('  4. 如有新术语，更新 docs/GLOSSARY.md\n');
  }

  // CONTEXT.md 变更校验：若本会话有关键编辑但 CONTEXT.md 未在编辑后被更新，则提醒
  if (hasEditFlag) {
    try {
      const lastEditAt = Number(fs.readFileSync(lastEditFlag, 'utf8')) || 0;
      let contextMtime = 0;
      if (fs.existsSync(contextPath)) {
        contextMtime = fs.statSync(contextPath).mtimeMs;
      }

      if (contextMtime < lastEditAt) {
        process.stderr.write('\n[ContextGuard] 检测到关键编辑后 .claude/memory/CONTEXT.md 未同步更新。\n');
        process.stderr.write('  CLAUDE.md §2 铁律 #7：每条指令完成后立即更新 CONTEXT.md。\n');
        process.stderr.write('  请补充：上次操作 / 时间戳 / 完成功能 / 进度。\n');
      }

      // 清理时间戳
      fs.rmSync(lastEditFlag, { force: true });
    } catch {}
  }

  if (!hasWikiFlag && !hasEditFlag) {
    process.stderr.write('[SessionEnd] 收尾清单：\n');
    process.stderr.write('  1. .claude/memory/CONTEXT.md 是否已更新？\n');
    process.stderr.write('  2. 是否有需要沉淀的经验教训？\n');
    process.stderr.write('  3. 是否有未提交的修改？\n');
  }
}
