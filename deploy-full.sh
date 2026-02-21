#!/bin/bash

API_KEY="oa-pages-key-eed0cbae97951517d34bed00cd97b8aedf54cb9743c1d48c"
SITE="dian-dian-story"

echo "🚀 开始部署 $SITE"
echo ""

# 部署首页
echo "📄 上传首页..."
curl -X POST "https://pages.woa.com/api/upload" \
  -H "X-Api-Key: $API_KEY" \
  -F "site=$SITE" \
  -F "file=@index.html" \
  -F "path=index.html"

echo ""
echo "✅ 首页上传完成"
echo ""

# 部署各章节（分批，避免超时）
for i in {1..4}; do
    echo "📄 上传第 $i 章..."
    curl -X POST "https://pages.woa.com/api/upload" \
      -H "X-Api-Key: $API_KEY" \
      -F "site=$SITE" \
      -F "file=@chapter-$i.html" \
      -F "path=chapter-$i.html"
    
    echo ""
    sleep 1
done

echo "🎉 第一批部署完成！"
