#!/usr/bin/env python3
"""一次性安裝：python setup.py
Mac / Windows / Linux 通用。會檢查同安裝：Node 套件（KaTeX 公式）、Python 套件、瀏覽器、ffmpeg、思源字型、.env。"""
import os, shutil, subprocess, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
ok = lambda m: print('✓', m)
bad = lambda m: print('✗', m)
problems = []

# 1. Node + KaTeX
if shutil.which('npm'):
    subprocess.run('npm install --silent', shell=True, check=True)
    k = ROOT / 'shared' / 'katex'
    shutil.rmtree(k, ignore_errors=True); k.mkdir(parents=True)
    shutil.copy(ROOT / 'node_modules/katex/dist/katex.min.css', k)
    shutil.copytree(ROOT / 'node_modules/katex/dist/fonts', k / 'fonts')
    ok('KaTeX（公式排版）')
else:
    bad('未裝 Node.js：去 https://nodejs.org 下載 LTS 版，裝完再行一次 python setup.py'); problems.append('node')

# 2. Python 套件
pkgs = ['playwright', 'fonttools', 'brotli', 'pillow', 'requests', 'edge-tts']
r = subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', *pkgs])
if r.returncode:
    subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '--break-system-packages', *pkgs])
ok('Python 套件：' + ', '.join(pkgs))

# 3. 瀏覽器（用嚟逐格截圖）
r = subprocess.run([sys.executable, '-m', 'playwright', 'install', 'chromium'])
ok('Chromium') if r.returncode == 0 else bad('Chromium 裝唔到；有 Google Chrome 或 Edge 都可以照用')

# 4. ffmpeg（合成影片）
if shutil.which('ffmpeg') and shutil.which('ffprobe'):
    ok('ffmpeg')
else:
    bad('未裝 ffmpeg：Mac 行 brew install ffmpeg；Windows 行 winget install ffmpeg；裝完重開終端機')
    problems.append('ffmpeg')

# 5. 思源字型（下載到 fonts/src；已經有就跳過）
src = ROOT / 'fonts' / 'src'; src.mkdir(parents=True, exist_ok=True)
BASE = 'https://github.com/notofonts/noto-cjk/raw/main/'
for rel in ('Sans/SubsetOTF/HK/NotoSansHK-Black.otf', 'Sans/SubsetOTF/HK/NotoSansHK-Bold.otf', 'Serif/SubsetOTF/HK/NotoSerifHK-Black.otf'):
    dst = src / rel.split('/')[-1]
    if dst.exists(): continue
    try:
        print('下載', dst.name, '…')
        urllib.request.urlretrieve(BASE + rel, dst)
    except Exception as e:
        bad(f'下載 {dst.name} 失敗（{e}）：會用系統字型代替')
        dst.unlink(missing_ok=True)
if list(src.glob('*.otf')): ok('思源字型')

# 6. .env
env = ROOT / '.env'
if not env.exists():
    shutil.copy(ROOT / '.env.example', env)
    print('→ 開咗 .env：用 MiniMax 配音就填 MM_KEY；想免費試就將 TTS_ENGINE 改做 edge')
try: env.chmod(0o600)
except OSError: pass
(ROOT / 'projects').mkdir(exist_ok=True)

print('\n完成！' if not problems else f'\n仲差：{", ".join(problems)}（睇上面嘅 ✗）')
print('下一步：python reel.py qa specs/demand_law.py')
