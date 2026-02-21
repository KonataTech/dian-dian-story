const fs = require('fs');

// 读取故事数据
const storyData = JSON.parse(fs.readFileSync('story-content-full.json', 'utf8'));

// 音频时长数据（秒）
const audioDurations = {
    1: 426,  // 7:06
    2: 330,  // 5:30
    3: 264,  // 4:24
    4: 252,  // 4:12
    5: 287,  // 4:47
    6: 278,  // 4:38
    7: 242,  // 4:02
    8: 256,  // 4:16
    9: 226,  // 3:46
    10: 265, // 4:25
    11: 262, // 4:22
    12: 313  // 5:13
};

// 格式化时间（mm:ss 格式）
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// 生成章节HTML
function generateChapterHTML(chapter, prevChapter, nextChapter) {
    const duration = formatTime(audioDurations[chapter.number]);
    
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${chapter.title} - 点点的奇妙之旅</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: "Noto Serif SC", "PingFang SC", "Hiragino Sans GB", sans-serif;
            background: linear-gradient(135deg, #FFF5E8 0%, #FFE8D6 100%);
            min-height: 100vh;
            padding: 0;
            color: #3A3A3A;
            overflow-x: hidden;
        }

        /* 弥散渐变背景 */
        body::before {
            content: '';
            position: fixed;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: 
                radial-gradient(circle at 20% 50%, rgba(255, 183, 77, 0.15) 0%, transparent 50%),
                radial-gradient(circle at 80% 80%, rgba(255, 138, 101, 0.12) 0%, transparent 50%),
                radial-gradient(circle at 40% 90%, rgba(255, 224, 178, 0.1) 0%, transparent 50%);
            animation: drift 20s ease-in-out infinite;
            pointer-events: none;
            z-index: 0;
        }

        @keyframes drift {
            0%, 100% { transform: translate(0, 0); }
            50% { transform: translate(-5%, -5%); }
        }

        .container {
            max-width: 900px;
            margin: 0 auto;
            padding: 40px 20px;
            position: relative;
            z-index: 1;
        }

        /* 头部导航 */
        .header-nav {
            margin-bottom: 32px;
        }

        .back-to-index {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 12px 20px;
            background: rgba(58, 58, 58, 0.7);
            backdrop-filter: blur(12px);
            color: white;
            text-decoration: none;
            border-radius: 16px;
            transition: all 0.3s ease;
            font-size: 0.95em;
        }

        .back-to-index:hover {
            background: rgba(58, 58, 58, 0.85);
            transform: translateX(-4px);
        }

        /* 章节内容卡片 */
        .chapter-card {
            background: rgba(58, 58, 58, 0.85);
            backdrop-filter: blur(20px);
            border-radius: 32px;
            padding: 48px;
            margin-bottom: 32px;
            box-shadow: 
                0 20px 60px rgba(0, 0, 0, 0.15),
                inset 0 1px 0 rgba(255, 255, 255, 0.1);
            position: relative;
            overflow: hidden;
            animation: fadeInUp 0.6s ease-out;
        }

        .chapter-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 1px;
            background: linear-gradient(90deg, 
                transparent, 
                rgba(255, 183, 77, 0.5), 
                transparent);
        }

        .chapter-header {
            margin-bottom: 32px;
        }

        .chapter-number {
            display: inline-block;
            padding: 8px 20px;
            background: linear-gradient(135deg, #FFB74D 0%, #FF8A65 100%);
            border-radius: 12px;
            font-size: 0.9em;
            font-weight: 600;
            margin-bottom: 16px;
            letter-spacing: 0.5px;
            color: white;
        }

        .chapter-title {
            font-size: 2em;
            color: #FFB74D;
            font-weight: 600;
            letter-spacing: 0.5px;
            margin-bottom: 24px;
        }

        /* 音频播放器 - 优化版 */
        .audio-player {
            display: flex;
            align-items: center;
            gap: 16px;
            padding: 20px;
            background: rgba(255, 255, 255, 0.08);
            border-radius: 20px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            margin-bottom: 32px;
        }

        .play-btn {
            width: 56px;
            height: 56px;
            border-radius: 50%;
            background: linear-gradient(135deg, #FFB74D 0%, #FF8A65 100%);
            border: none;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
            flex-shrink: 0;
            box-shadow: 0 6px 20px rgba(255, 138, 101, 0.4);
        }

        .play-btn:hover {
            transform: scale(1.05);
            box-shadow: 0 8px 28px rgba(255, 138, 101, 0.6);
        }

        .play-btn:active {
            transform: scale(0.95);
        }

        .play-btn svg {
            width: 24px;
            height: 24px;
            fill: white;
        }

        .play-btn.playing svg:first-child {
            display: none;
        }

        .play-btn:not(.playing) svg:last-child {
            display: none;
        }

        .audio-info {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 10px;
            min-width: 0;
        }

        .audio-progress {
            width: 100%;
            height: 8px;
            background: rgba(255, 255, 255, 0.15);
            border-radius: 4px;
            overflow: hidden;
            cursor: pointer;
            position: relative;
            touch-action: none;
        }

        .audio-progress-bar {
            height: 100%;
            background: linear-gradient(90deg, #FFB74D 0%, #FF8A65 100%);
            width: 0%;
            transition: width 0.1s linear;
            border-radius: 4px;
            position: relative;
        }

        .audio-progress-bar::after {
            content: '';
            position: absolute;
            right: -6px;
            top: 50%;
            transform: translateY(-50%);
            width: 16px;
            height: 16px;
            background: white;
            border-radius: 50%;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
            opacity: 0;
            transition: opacity 0.2s;
        }

        .audio-progress:hover .audio-progress-bar::after,
        .audio-progress:active .audio-progress-bar::after {
            opacity: 1;
        }

        .audio-time {
            display: flex;
            justify-content: space-between;
            align-items: center;
            color: rgba(255, 255, 255, 0.7);
            font-size: 0.9em;
            font-family: 'SF Mono', 'Monaco', 'Courier New', monospace;
            font-weight: 500;
            letter-spacing: 0.5px;
        }

        /* 正文内容 */
        .chapter-content {
            color: rgba(255, 255, 255, 0.9);
            line-height: 2;
            font-size: 1.1em;
        }

        .chapter-content p {
            margin-bottom: 24px;
            text-indent: 2em;
        }

        /* 导航按钮 */
        .chapter-nav {
            display: grid;
            grid-template-columns: 1fr auto 1fr;
            gap: 16px;
            align-items: center;
            margin-top: 48px;
        }

        .nav-btn {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 14px 24px;
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(12px);
            color: white;
            text-decoration: none;
            border-radius: 16px;
            transition: all 0.3s ease;
            border: 1px solid rgba(255, 255, 255, 0.1);
            font-size: 0.95em;
        }

        .nav-btn:hover {
            background: rgba(255, 255, 255, 0.15);
            border-color: rgba(255, 183, 77, 0.3);
            transform: translateY(-2px);
        }

        .nav-btn.disabled {
            opacity: 0.3;
            pointer-events: none;
        }

        .nav-btn-prev {
            justify-self: start;
        }

        .nav-btn-next {
            justify-self: end;
        }

        .nav-btn-home {
            justify-self: center;
        }

        /* 响应式设计 - 优化移动端 */
        @media (max-width: 768px) {
            .container {
                padding: 24px 16px;
            }

            .chapter-card {
                padding: 24px 20px;
                border-radius: 24px;
            }

            .chapter-title {
                font-size: 1.5em;
            }

            .chapter-content {
                font-size: 1em;
                line-height: 1.9;
            }

            .audio-player {
                gap: 12px;
                padding: 16px;
            }

            .play-btn {
                width: 52px;
                height: 52px;
            }

            .play-btn svg {
                width: 22px;
                height: 22px;
            }

            .audio-progress {
                height: 10px;
            }

            .audio-progress-bar::after {
                width: 18px;
                height: 18px;
                right: -8px;
            }

            .audio-time {
                font-size: 0.85em;
            }

            .chapter-nav {
                grid-template-columns: 1fr;
                gap: 12px;
            }

            .nav-btn {
                width: 100%;
                justify-content: center;
            }

            .nav-btn-prev,
            .nav-btn-next,
            .nav-btn-home {
                justify-self: stretch;
            }
        }

        /* 加载动画 */
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header-nav">
            <a href="index.html" class="back-to-index">
                ← 返回目录
            </a>
        </div>

        <div class="chapter-card">
            <div class="chapter-header">
                <span class="chapter-number">第${['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'][chapter.number - 1]}章</span>
                <h1 class="chapter-title">${chapter.title.replace(/^第[一二三四五六七八九十]+章\s*/, '')}</h1>
            </div>

            <!-- 音频播放器 -->
            <div class="audio-player">
                <button class="play-btn" id="playBtn">
                    <svg viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z"/>
                    </svg>
                    <svg viewBox="0 0 24 24">
                        <path d="M6 4h4v16H6zM14 4h4v16h-4z"/>
                    </svg>
                </button>
                
                <div class="audio-info">
                    <div class="audio-progress" id="progressBar">
                        <div class="audio-progress-bar" id="progressFill"></div>
                    </div>
                    <div class="audio-time">
                        <span id="currentTime">0:00</span>
                        <span id="duration">${duration}</span>
                    </div>
                </div>
            </div>

            <!-- 正文内容 -->
            <div class="chapter-content">
                ${chapter.content}
            </div>

            <!-- 章节导航 -->
            <div class="chapter-nav">
                ${prevChapter ? 
                    `<a href="chapter-${prevChapter}.html" class="nav-btn nav-btn-prev">← 上一章</a>` : 
                    `<span class="nav-btn nav-btn-prev disabled">← 上一章</span>`
                }
                
                <a href="index.html" class="nav-btn nav-btn-home">📚 目录</a>
                
                ${nextChapter ? 
                    `<a href="chapter-${nextChapter}.html" class="nav-btn nav-btn-next">下一章 →</a>` : 
                    `<span class="nav-btn nav-btn-next disabled">下一章 →</span>`
                }
            </div>
        </div>
    </div>

    <audio id="chapterAudio" preload="metadata">
        <source src="chapter${chapter.number}-audio-clean.mp3" type="audio/mpeg">
    </audio>

    <script>
        const audio = document.getElementById('chapterAudio');
        const playBtn = document.getElementById('playBtn');
        const progressBar = document.getElementById('progressBar');
        const progressFill = document.getElementById('progressFill');
        const currentTimeEl = document.getElementById('currentTime');
        const durationEl = document.getElementById('duration');

        // 格式化时间（统一为 mm:ss 格式）
        function formatTime(seconds) {
            if (isNaN(seconds) || seconds === 0) return '0:00';
            const mins = Math.floor(seconds / 60);
            const secs = Math.floor(seconds % 60);
            return mins + ':' + (secs < 10 ? '0' + secs : secs);
        }

        // 加载元数据后更新时长显示
        audio.addEventListener('loadedmetadata', () => {
            durationEl.textContent = formatTime(audio.duration);
        });

        // 播放/暂停
        playBtn.addEventListener('click', () => {
            if (audio.paused) {
                audio.play();
                playBtn.classList.add('playing');
            } else {
                audio.pause();
                playBtn.classList.remove('playing');
            }
        });

        // 更新进度条
        audio.addEventListener('timeupdate', () => {
            const progress = (audio.currentTime / audio.duration) * 100;
            progressFill.style.width = progress + '%';
            currentTimeEl.textContent = formatTime(audio.currentTime);
        });

        // 点击进度条跳转（支持触摸）
        function seekAudio(e) {
            const rect = progressBar.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const percent = (clientX - rect.left) / rect.width;
            audio.currentTime = Math.max(0, Math.min(1, percent)) * audio.duration;
        }

        progressBar.addEventListener('click', seekAudio);
        progressBar.addEventListener('touchstart', (e) => {
            e.preventDefault();
            seekAudio(e);
        });

        // 音频结束
        audio.addEventListener('ended', () => {
            playBtn.classList.remove('playing');
            progressFill.style.width = '0%';
        });
    </script>
</body>
</html>`;
}

// 生成所有章节
storyData.chapters.forEach((chapter, index) => {
    const prevChapter = index > 0 ? index : null;
    const nextChapter = index < storyData.chapters.length - 1 ? index + 2 : null;
    
    const html = generateChapterHTML(chapter, prevChapter, nextChapter);
    fs.writeFileSync(`chapter-${chapter.number}.html`, html, 'utf8');
    console.log(`✅ 生成 chapter-${chapter.number}.html`);
});

console.log('\n🎉 所有章节生成完成！');
