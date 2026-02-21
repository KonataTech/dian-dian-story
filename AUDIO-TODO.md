# 音频重新生成任务

## 📋 状态

### ✅ 已完成
- [x] 网站回退到上一个版本
- [x] 识别音频问题:文本包含 HTML 标签(`<p>`)
- [x] 清理所有 12 个章节的文本文件(移除 HTML 标签)
- [x] 保留旧音频备份在 `/tmp/dian-dian-vercel/`

### 🔄 进行中
- [ ] 用干净文本重新生成所有 12 个章节音频

### ⏸️ 待处理
- [ ] 合并所有章节音频为完整版
- [ ] 在首页添加完整音频播放器(放在目录前面)
- [ ] 部署更新后的版本

## 📁 文件位置

**干净的文本文件**(无 HTML 标签):
```
/root/.openclaw/workspace/story-generator/chapter1-text.txt  (1262 字符)
/root/.openclaw/workspace/story-generator/chapter2-text.txt  (1454 字符)
...
/root/.openclaw/workspace/story-generator/chapter12-text.txt (1519 字符)
```

**旧音频备份**(包含 HTML 标签问题):
```
/tmp/dian-dian-vercel/chapter1-audio.mp3  (1.7MB, 4:55)
/tmp/dian-dian-vercel/chapter2-audio.mp3  (1.9MB)
...
```

**目标输出**:
```
/root/.openclaw/workspace/story-generator/chapter1-audio.mp3 (待生成)
...
/root/.openclaw/workspace/story-generator/full-story.mp3 (待合并)
```

## ⚠️ 问题

### TTS 工具限制
- OpenClaw `tts()` 工具对长文本有限制
- 单次调用返回空文件(0字节)
- 需要分段处理或使用其他方法

### 可能的解决方案

1. **分段生成** (推荐)
   - 将每章文本分成 800 字符的小段
   - 逐段调用 TTS
   - 用 ffmpeg 合并音频段

2. **手动逐章生成**
   - 用 `tts()` 工具手动生成每章
   - 需要 12 次手动操作

3. **使用外部 TTS 服务**
   - Edge TTS / Azure TTS
   - 百度 / 腾讯语音合成 API

## 📝 下一步

由于 TTS 工具限制,建议:
1. 先测试能否成功生成一个章节的完整音频
2. 如果成功,批量处理其余章节
3. 如果失败,考虑使用外部 TTS 服务

## 💡 记住

- **音频播放器必须在目录前面**
- 完整版音频放在首页顶部
- 不做 PWA 功能
