#!/usr/bin/env python3
"""一條片睇明：一個指令行晒成條流程（Mac / Windows / Linux 通用）

  python reel.py qa specs/demand_law.py       生成畫面 → 估時間 → 出 QA 檢查圖（唔使配音，免費）
  python reel.py render demand_law            配音 → 對字幕 → 出片（final.mp4、final.srt、cover.jpg）
  python reel.py check demand_law             喺成品抽 16 格做檢查圖，再檢查字幕有冇斷開英文字
  python reel.py deliver demand_law "需求定律"  將影片、字幕、封面複製去 output/<課題>/，檔名用課題名
  python reel.py site                         按 site/config.json 壓縮影片、砌網站 → site_out/
  python reel.py meta                         按 site/config.json 出 YouTube 標題描述 → youtube/videos.json
  python reel.py scan <資料夾>                 上載去 GitHub 之前檢查有冇 API key 或者 .env（site 會自動做）

可以一次過做幾條：python reel.py qa specs/a.py specs/b.py ；python reel.py render a b"""
import os, re, shutil, subprocess, sys
from pathlib import Path

KIT = Path(__file__).resolve().parent
PROJ = Path(os.environ.get('REEL_OUT', str(KIT / 'projects')))
PY = sys.executable


def run(args, cwd=None, quiet=False):
    r = subprocess.run(args, cwd=cwd, capture_output=quiet, text=True)
    if r.returncode:
        if quiet: print(r.stdout[-2000:], r.stderr[-2000:])
        sys.exit(f'✗ 出錯：{" ".join(map(str, args))}')
    return r


def slug_of(spec):
    s = Path(spec).read_text(encoding='utf-8')
    m = re.search(r"slug\s*=\s*['\"]([^'\"]+)", s)
    return m.group(1) if m else Path(spec).stem


def qa(specs):
    for sp in specs:
        run([PY, KIT / 'gen.py', sp])
    run([PY, KIT / 'make_fonts.py'])
    for sp in specs:
        d = PROJ / slug_of(sp); (d / 'build').mkdir(exist_ok=True)
        r = run([PY, 'build.py', '--estimate', '--no-render'], cwd=d, quiet=True)
        print(''.join(l + '\n' for l in r.stdout.splitlines() if '總長' in l), end='')
        run([PY, KIT / 'qa.py', d])
        print('→ 檢查圖：', d / 'build' / 'qa_sheet.png')


def render(slugs):
    for s in slugs:
        d = PROJ / s
        env = KIT / '.env'
        if env.exists(): shutil.copy(env, d / '.env')
        print(f'=== {s} 開始（約 4–5 分鐘）')
        log = d / 'build' / 'render.log'; log.parent.mkdir(exist_ok=True)
        with open(log, 'w', encoding='utf-8') as f:
            r = subprocess.run([PY, 'build.py'], cwd=d, stdout=f, stderr=subprocess.STDOUT)
        if r.returncode:
            print(f'✗ {s} 失敗，最後幾行：'); print(''.join(log.read_text(encoding='utf-8').splitlines(True)[-8:])); continue
        print(f'✓ {s} 完成：{duration(d / "final.mp4"):.1f} 秒 → {d / "final.mp4"}')


def duration(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)],
                                capture_output=True, text=True).stdout or 0)


def check(slugs):
    for s in slugs:
        d = PROJ / s; D = duration(d / 'final.mp4')
        ts = [str(round(1 + i * (D - 3) / 15, 1)) for i in range(16)]
        run([PY, 'check.py', 'video', 'final.mp4', *ts], cwd=d, quiet=True)
        L = [l.strip() for l in (d / 'final.srt').read_text(encoding='utf-8').splitlines()
             if l.strip() and not re.match(r'^\d+$|^\d\d:', l.strip())]
        split = [(a, b) for a, b in zip(L, L[1:]) if a[-1:].isascii() and a[-1:].isalpha() and b[:1].isascii() and b[:1].isalpha()]
        print(f'{s}：{D:.1f} 秒；檢查圖 → {d / "build" / "qa_sheet.png"}')
        print('  ⚠ 字幕斷開英文字：', split) if split else print('  ✓ 字幕冇斷開英文字')


def deliver(slug, title):
    d = PROJ / slug; out = KIT / 'output' / title; out.mkdir(parents=True, exist_ok=True)
    for src, ext in (('final.mp4', '.mp4'), ('final.srt', '.srt'), ('cover.jpg', '_封面.jpg')):
        if (d / src).exists(): shutil.copy(d / src, out / (title + ext))
    print('→', out)


SECRET_NAMES = ('.env', 'client_secret.json', 'token.json')
TEXT_EXT = {'.html', '.htm', '.js', '.json', '.css', '.txt', '.md', '.py', '.srt', '.csv', '.xml', '.yml', '.yaml', '.env', ''}


def secret_values():
    vals = set()
    for k in ('MM_KEY', 'GEMINI_KEY'):
        if os.environ.get(k): vals.add(os.environ[k])
    env = KIT / '.env'
    if env.exists():
        for line in env.read_text(encoding='utf-8').splitlines():
            if '=' in line and line.split('=', 1)[0].strip() in ('MM_KEY', 'GEMINI_KEY') and line.split('=', 1)[1].strip():
                vals.add(line.split('=', 1)[1].strip())
    return {v for v in vals if len(v) >= 12}


def scan(folder):
    """上載之前檢查：唔可以有 .env、Google 憑證、或者任何 API key 字串。"""
    folder = Path(folder).resolve(); vals = secret_values(); bad = []
    pat = re.compile(r'(MM_KEY|GEMINI_KEY)\s*=\s*\S{12,}|eyJhbGciOi[\w-]{20,}|AIza[\w-]{30,}|sk-[A-Za-z0-9_-]{20,}')
    for f in folder.rglob('*'):
        if not f.is_file() or 'node_modules' in f.parts: continue
        if f.name in SECRET_NAMES: bad.append((f, '敏感檔案')); continue
        if f.suffix.lower() not in TEXT_EXT or f.stat().st_size > 5_000_000: continue
        t = f.read_text(encoding='utf-8', errors='ignore')
        if any(v in t for v in vals) or pat.search(t): bad.append((f, '似 API key 嘅字串'))
    if bad:
        print('✗ 唔好上載！搵到：')
        for f, why in bad: print(f'   {f.relative_to(folder)}（{why}）')
        sys.exit(1)
    print(f'✓ {folder.name}：冇搵到 key 或者敏感檔案，可以上載')


if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1] not in ('qa', 'render', 'check', 'deliver', 'site', 'meta', 'scan'):
        sys.exit(__doc__)
    cmd, args = sys.argv[1], sys.argv[2:]
    if cmd == 'qa': qa(args)
    elif cmd == 'render': render(args)
    elif cmd == 'check': check(args)
    elif cmd == 'deliver': deliver(*args[:2])
    elif cmd == 'site':
        run([PY, KIT / 'site' / 'build_site.py'])
        import json; scan(KIT / json.loads((KIT / 'site' / 'config.json').read_text(encoding='utf-8')).get('out', 'site_out'))
    elif cmd == 'scan': scan(args[0] if args else KIT / 'site_out')
    elif cmd == 'meta': run([PY, KIT / 'youtube' / 'make_meta.py'])
