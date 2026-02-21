#!/usr/bin/env python3
import sys

print("🔄 读取 base64 音频...")
with open('full-story.base64', 'r') as f:
    base64_audio = f.read().strip()

print(f"✅ Base64 音频大小: {len(base64_audio)} 字符")

print("🔄 读取 HTML 模板...")
with open('index-new.html', 'r') as f:
    html = f.read()

print("🔄 替换占位符...")
html = html.replace('AUDIO_BASE64_PLACEHOLDER', base64_audio)

print("🔄 写入最终文件...")
with open('index-with-audio.html', 'w') as f:
    f.write(html)

print("✅ 完成！")
print(f"📊 最终文件大小: {len(html) / 1024 / 1024:.2f} MB")
