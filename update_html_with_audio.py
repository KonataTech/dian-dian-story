import os
import base64
import re

print("🔧 更新所有章节HTML，添加音频播放器...\n")

for i in range(1, 13):
    html_file = f'chapter-{i}.html'
    audio_file = f'chapter{i}-audio.mp3'
    
    print(f"📄 处理 {html_file}...")
    
    # 读取HTML
    with open(html_file, 'r', encoding='utf-8') as f:
        html = f.read()
    
    # 检查是否已有音频播放器
    if '<div class="audio-player">' in html:
        print(f"  ⏭️  已有音频播放器，跳过")
        continue
    
    # 等待音频文件生成
    if not os.path.exists(audio_file) or os.path.getsize(audio_file) < 1000:
        print(f"  ⏳ 等待音频生成...")
        continue
    
    # 读取音频并转为 Base64
    with open(audio_file, 'rb') as f:
        audio_data = f.read()
        audio_b64 = base64.b64encode(audio_data).decode('utf-8')
    
    size_kb = len(audio_data) / 1024
    print(f"  🎵 音频: {size_kb:.1f} KB")
    
    # 计算时长（粗略估算：48kbps）
    duration_sec = int(len(audio_data) * 8 / 48000)
    minutes = duration_sec // 60
    seconds = duration_sec % 60
    if minutes > 0:
        time_str = f'{minutes}分{seconds}秒'
    else:
        time_str = f'{seconds}秒'
    
    # 创建音频播放器HTML
    audio_player = f'''
            
            <div class="audio-player">
                <button class="audio-btn" id="playBtn">
                    <svg class="icon play-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                    <svg class="icon pause-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" style="display: none;">
                        <rect x="6" y="4" width="4" height="16"></rect>
                        <rect x="14" y="4" width="4" height="16"></rect>
                    </svg>
                    <span class="audio-text">播放朗读</span>
                </button>
                <div class="audio-info">
                    <span class="audio-duration">时长: {time_str}</span>
                </div>
            </div>
            
            <audio id="chapterAudio" style="display: none;">
                <source src="data:audio/mpeg;base64,{audio_b64}" type="audio/mpeg">
            </audio>
            
            <style>
                .audio-player {{
                    margin: 25px 0;
                    padding: 20px;
                    background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 15px;
                }}
                
                .audio-btn {{
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 12px 24px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-size: 1.1em;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    font-family: inherit;
                }}
                
                .audio-btn:hover {{
                    transform: translateY(-2px);
                    box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
                }}
                
                .icon {{
                    width: 20px;
                    height: 20px;
                    stroke-width: 2;
                }}
                
                .audio-info {{
                    color: #667eea;
                    font-size: 0.95em;
                }}
                
                .audio-btn.playing .play-icon {{
                    display: none;
                }}
                
                .audio-btn.playing .pause-icon {{
                    display: block;
                }}
                
                @media (max-width: 768px) {{
                    .audio-player {{
                        flex-direction: column;
                        text-align: center;
                    }}
                    
                    .audio-btn {{
                        width: 100%;
                        justify-content: center;
                    }}
                }}
            </style>
            
            <script>
                const audio = document.getElementById('chapterAudio');
                const playBtn = document.getElementById('playBtn');
                const playIcon = playBtn.querySelector('.play-icon');
                const pauseIcon = playBtn.querySelector('.pause-icon');
                const audioText = playBtn.querySelector('.audio-text');
                
                playBtn.addEventListener('click', () => {{
                    if (audio.paused) {{
                        audio.play();
                        playBtn.classList.add('playing');
                        playIcon.style.display = 'none';
                        pauseIcon.style.display = 'block';
                        audioText.textContent = '暂停';
                    }} else {{
                        audio.pause();
                        playBtn.classList.remove('playing');
                        playIcon.style.display = 'block';
                        pauseIcon.style.display = 'none';
                        audioText.textContent = '播放朗读';
                    }}
                }});
                
                audio.addEventListener('ended', () => {{
                    playBtn.classList.remove('playing');
                    playIcon.style.display = 'block';
                    pauseIcon.style.display = 'none';
                    audioText.textContent = '播放朗读';
                }});
            </script>
'''
    
    # 在 </h2> 后插入（如果还没有音频播放器）
    if '<audio id="chapterAudio"' not in html:
        html = re.sub(r'(</h2>)', r'\1' + audio_player, html, count=1)
    
    # 保存
    with open(html_file, 'w', encoding='utf-8') as f:
        f.write(html)
    
    print(f"  ✅ 已添加音频播放器")

print("\n🎉 HTML更新完成！")

