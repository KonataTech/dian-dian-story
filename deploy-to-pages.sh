#!/bin/bash
# 部署到腾讯云 Pages

echo "准备部署到 pages.woa.com..."

# 检查是否有 pages CLI
if ! command -v pages &> /dev/null; then
    echo "错误: 需要安装 pages CLI"
    echo "请访问: https://pages.woa.com/docs/cli"
    exit 1
fi

# 部署
pages deploy demo.html

echo "部署完成！"
