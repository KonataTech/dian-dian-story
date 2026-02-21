#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import json

# 读取完整故事
with open('story-content-full.json', 'r', encoding='utf-8') as f:
    story = json.load(f)

# 通用样式
common_style = '''
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: "Noto Serif SC", "Source Han Serif CN", serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
            color: #333;
        }
        
        .container {
            max-width: 800px;
            margin: 0 auto;
        }
        
        .header {
            text-align: center;
            color: white;
            margin-bottom: 40px;
            animation: fadeIn 1s ease-in;
        }
        
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        
        .header p {
            font-size: 1.2em;
            opacity: 0.9;
        }
        
        @keyframes fadeIn {
            from {
                opacity: 0;
                transform: translateY(-20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        @media (max-width: 768px) {
            body {
                padding: 15px;
            }
            
            .header h1 {
                font-size: 2em;
            }
            
            .header p {
                font-size: 1em;
            }
        }
'''

# 1. 生成目录页
index_html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{story['title']}</title>
    <style>
{common_style}
        
        .toc {{
            background: white;
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }}
        
        .toc h2 {{
            color: #667eea;
            font-size: 1.8em;
            margin-bottom: 30px;
            text-align: center;
            border-bottom: 3px solid #667eea;
            padding-bottom: 15px;
        }}
        
        .chapter-list {{
            list-style: none;
        }}
        
        .chapter-item {{
            margin-bottom: 15px;
            animation: slideUp 0.6s ease-out;
            animation-fill-mode: both;
        }}
        
        .chapter-item:nth-child(1) {{ animation-delay: 0.1s; }}
        .chapter-item:nth-child(2) {{ animation-delay: 0.15s; }}
        .chapter-item:nth-child(3) {{ animation-delay: 0.2s; }}
        .chapter-item:nth-child(4) {{ animation-delay: 0.25s; }}
        .chapter-item:nth-child(5) {{ animation-delay: 0.3s; }}
        .chapter-item:nth-child(6) {{ animation-delay: 0.35s; }}
        .chapter-item:nth-child(7) {{ animation-delay: 0.4s; }}
        .chapter-item:nth-child(8) {{ animation-delay: 0.45s; }}
        .chapter-item:nth-child(9) {{ animation-delay: 0.5s; }}
        .chapter-item:nth-child(10) {{ animation-delay: 0.55s; }}
        .chapter-item:nth-child(11) {{ animation-delay: 0.6s; }}
        .chapter-item:nth-child(12) {{ animation-delay: 0.65s; }}
        
        .chapter-link {{
            display: block;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-decoration: none;
            border-radius: 12px;
            transition: all 0.3s ease;
            font-size: 1.2em;
        }}
        
        .chapter-link:hover {{
            transform: translateX(10px);
            box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
        }}
        
        .chapter-number {{
            font-weight: bold;
            margin-right: 10px;
        }}
        
        @keyframes slideUp {{
            from {{
                opacity: 0;
                transform: translateY(20px);
            }}
            to {{
                opacity: 1;
                transform: translateY(0);
            }}
        }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>{story['title']}</h1>
            <p>{story['subtitle']}</p>
        </div>
        
        <div class="toc">
            <h2>📚 故事目录</h2>
            <ul class="chapter-list">
'''

chapter_names = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"]
for ch in story['chapters']:
    chapter_file = f"chapter-{ch['number']}.html"
    title_clean = ch['title'].replace(f'第{chapter_names[ch["number"]-1]}章 ', '')
    index_html += f'''                <li class="chapter-item">
                    <a href="{chapter_file}" class="chapter-link">
                        <span class="chapter-number">第{ch['number']}章</span>
                        {title_clean}
                    </a>
                </li>
'''

index_html += '''            </ul>
        </div>
    </div>
</body>
</html>
'''

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(index_html)

print("✅ 目录页: index.html")

# 2. 生成章节页
for ch in story['chapters']:
    num = ch['number']
    prev_link = f"chapter-{num-1}.html" if num > 1 else ""
    next_link = f"chapter-{num+1}.html" if num < len(story['chapters']) else ""
    
    chapter_html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{ch['title']} - {story['title']}</title>
    <style>
{common_style}
        
        .chapter {{
            background: white;
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            animation: slideUp 0.6s ease-out;
        }}
        
        .chapter h2 {{
            color: #667eea;
            font-size: 1.8em;
            margin-bottom: 30px;
            border-bottom: 3px solid #667eea;
            padding-bottom: 15px;
        }}
        
        .chapter p {{
            line-height: 2;
            font-size: 1.1em;
            text-indent: 2em;
            margin-bottom: 15px;
        }}
        
        .navigation {{
            margin-top: 40px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
        }}
        
        .nav-btn {{
            display: inline-block;
            padding: 12px 24px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-decoration: none;
            border-radius: 8px;
            transition: all 0.3s ease;
            font-size: 1em;
        }}
        
        .nav-btn:hover {{
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
        }}
        
        .nav-btn.disabled {{
            opacity: 0.3;
            pointer-events: none;
        }}
        
        .nav-center {{
            text-align: center;
        }}
        
        @keyframes slideUp {{
            from {{
                opacity: 0;
                transform: translateY(30px);
            }}
            to {{
                opacity: 1;
                transform: translateY(0);
            }}
        }}
        
        @media (max-width: 768px) {{
            .chapter {{
                padding: 25px;
            }}
            
            .chapter h2 {{
                font-size: 1.5em;
            }}
            
            .chapter p {{
                font-size: 1em;
            }}
            
            .navigation {{
                flex-direction: column;
            }}
            
            .nav-btn {{
                width: 100%;
                text-align: center;
            }}
        }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>{story['title']}</h1>
            <p>{story['subtitle']}</p>
        </div>
        
        <div class="chapter">
            <h2>{ch['title']}</h2>
            {ch['content']}
            
            <div class="navigation">
                <div>
'''
    
    if prev_link:
        chapter_html += f'                    <a href="{prev_link}" class="nav-btn">⬅️ 上一章</a>\n'
    else:
        chapter_html += '                    <span class="nav-btn disabled">⬅️ 上一章</span>\n'
    
    chapter_html += '''                </div>
                <div class="nav-center">
                    <a href="index.html" class="nav-btn">📚 返回目录</a>
                </div>
                <div>
'''
    
    if next_link:
        chapter_html += f'                    <a href="{next_link}" class="nav-btn">下一章 ➡️</a>\n'
    else:
        chapter_html += '                    <span class="nav-btn disabled">下一章 ➡️</span>\n'
    
    chapter_html += '''                </div>
            </div>
        </div>
    </div>
</body>
</html>
'''
    
    with open(f'chapter-{num}.html', 'w', encoding='utf-8') as f:
        f.write(chapter_html)
    
    print(f"✅ 章节页: chapter-{num}.html")

print(f"\n🎉 完成！共{len(story['chapters'])+1}个文件")
