"""將思源黑體／宋體（Noto Sans/Serif CJK）裁剪成影片用到嘅字，輸出到 fonts/*.woff2。
每次寫完新 spec 或者改咗字幕都要行一次：python make_fonts.py

搵字型嘅次序：
  1. .env 入面 FONT_DIR 指定嘅資料夾
  2. 系統字型資料夾（Linux / Mac / Windows）
  3. fonts/src/（setup.py 會自動下載到呢度）
搵唔到都唔會停：影片會用系統字型代替（例如微軟正黑體），只係冇咁靚。"""
import glob, os, string, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ALL = Path(os.environ.get('REEL_OUT', str(ROOT / 'projects')))


def env_get(k):
    f = ROOT / '.env'
    if f.exists():
        for line in f.read_text(encoding='utf-8').splitlines():
            if '=' in line and line.split('=', 1)[0].strip() == k:
                return line.split('=', 1)[1].strip() or None
    return os.environ.get(k)


DIRS = [env_get('FONT_DIR'), str(ROOT / 'fonts' / 'src'),
        '/usr/share/fonts/opentype/noto', '/usr/share/fonts/noto-cjk', '/usr/share/fonts/google-noto-cjk', '/usr/share/fonts',
        str(Path.home() / 'Library/Fonts'), '/Library/Fonts',
        str(Path.home() / 'AppData/Local/Microsoft/Windows/Fonts'), 'C:/Windows/Fonts']
# (輸出名, 候選檔名 [(檔名, ttc 入面第幾個字款)])；ttc 第 4 個 = 香港字形
WANT = [('hk-sans-black', [('NotoSansCJK-Black.ttc', 4), ('NotoSansHK-Black.otf', 0), ('NotoSansCJKhk-Black.otf', 0), ('NotoSansTC-Black.otf', 0), ('NotoSansTC-Black.ttf', 0)]),
        ('hk-sans-bold', [('NotoSansCJK-Bold.ttc', 4), ('NotoSansHK-Bold.otf', 0), ('NotoSansCJKhk-Bold.otf', 0), ('NotoSansTC-Bold.otf', 0), ('NotoSansTC-Bold.ttf', 0)]),
        ('hk-serif-black', [('NotoSerifCJK-Black.ttc', 4), ('NotoSerifHK-Black.otf', 0), ('NotoSerifCJKhk-Black.otf', 0), ('NotoSerifTC-Black.otf', 0), ('NotoSerifTC-Black.ttf', 0)])]


def find(cands):
    for d in filter(None, DIRS):
        if not os.path.isdir(d): continue
        for name, idx in cands:
            hits = glob.glob(os.path.join(d, '**', name), recursive=True)
            if hits: return hits[0], idx
    return None, None


chars = set(string.printable)
for f in glob.glob(str(ALL / '*/scenes/*.html')) + glob.glob(str(ROOT / 'shared/*.js')) + \
        glob.glob(str(ALL / '*/narration.json')) + glob.glob(str(ROOT / 'specs/*.py')):
    chars |= set(Path(f).read_text(encoding='utf-8'))
chars |= set('，。！？：；、「」『』《》（）【】＝→◆①②③④×…—・／＋ΔθλπΩμ±≈≠≤≥√²³⁻¹½')
txt = ROOT / 'build' / 'chars.txt'; txt.parent.mkdir(exist_ok=True)
txt.write_text(''.join(sorted(c for c in chars if c.isprintable())), encoding='utf-8')
(ROOT / 'fonts').mkdir(exist_ok=True)

missing = []
for out, cands in WANT:
    src, idx = find(cands)
    if not src:
        missing.append(out); continue
    subprocess.run([sys.executable, '-m', 'fontTools.subset', src, f'--font-number={idx}', f'--text-file={txt}', '--flavor=woff2',
                    '--layout-features=*', f'--output-file={ROOT / "fonts" / (out + ".woff2")}'], check=True)
print(len(chars), '個字')
if missing:
    print('⚠ 搵唔到思源字型：', ', '.join(missing), '→ 會用系統字型代替。想用思源字型就行 python setup.py，或者喺 .env 設 FONT_DIR。')
