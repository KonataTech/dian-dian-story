#!/bin/bash

echo "🎙️ 开始为所有章节生成音频..."
echo ""

# 提取每章的文本内容
for i in {1..12}; do
    echo "📖 处理第 $i 章..."
    
    # 从HTML中提取文本内容（去除标签）
    python3 << EOF
import re
from html.parser import HTMLParser

class TextExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.text = []
        self.in_content = False
    
    def handle_starttag(self, tag, attrs):
        if tag == 'div':
            for attr, value in attrs:
                if attr == 'class' and 'content' in value:
                    self.in_content = True
    
    def handle_endtag(self, tag):
        if tag == 'div' and self.in_content:
            self.in_content = False
    
    def handle_data(self, data):
        if self.in_content:
            text = data.strip()
            if text and len(text) > 10:  # 忽略短文本
                self.text.append(text)

with open('chapter-$i.html', 'r', encoding='utf-8') as f:
    html = f.read()

parser = TextExtractor()
parser.feed(html)

# 保存文本
with open('chapter$i-text.txt', 'w', encoding='utf-8') as f:
    f.write('\n\n'.join(parser.text))

print(f"✅ 第 $i 章文本提取完成")
EOF

    # 生成音频
    echo "  🎵 生成音频..."
    edge-tts \
      --voice "zh-CN-XiaoxiaoNeural" \
      --rate="+0%" \
      --text "$(cat chapter$i-text.txt)" \
      --write-media chapter$i-audio.mp3
    
    # 检查文件大小
    size=$(ls -lh chapter$i-audio.mp3 | awk '{print $5}')
    echo "  ✅ 第 $i 章音频生成完成 (${size})"
    echo ""
done

echo "🎉 所有音频生成完成！"
