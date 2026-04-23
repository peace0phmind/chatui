#!/bin/bash
# E2E测试运行脚本

echo "=== 红利领取流程 E2E测试 ==="

# 检查服务器是否运行
if curl -s http://localhost:3000 > /dev/null 2>&1; then
  echo "✓ 开发服务器已运行"
else
  echo "⚠ 开发服务器未运行"
  echo "请在tmux中启动服务器："
  echo "  tmux new-session -d -s dev 'bun run dev'"
  echo "  或使用已有tmux session:"
  echo "  tmux attach -t dev"
  echo ""
  echo "等待服务器启动后，运行测试："
  echo "  bun run test:e2e tests/e2e/dividend-application.spec.ts"
  exit 1
fi

# 运行E2E测试
echo ""
echo "运行Playwright E2E测试..."
bun run test:e2e tests/e2e/dividend-application.spec.ts

echo ""
echo "=== 测试完成 ==="