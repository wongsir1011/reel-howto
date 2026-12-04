#!/usr/bin/env python3
"""將出好嘅片壓縮成 720×1280，砌一個網站（導覽列、搜尋、放大播放、下載）。
設定全部喺 site/config.json；行 python reel.py site。
輸出到 config 嘅 "out"（預設 site_out/），將成個資料夾上傳去 GitHub repo，開 GitHub Pages 就上線。"""
import json, os, subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent; KIT = HERE.parent
C = json.loads((HERE / 'config.json').read_text(encoding='utf-8'))
REELS = Path(os.environ.get('REEL_OUT', str(KIT / 'projects')))
SITE = (KIT / C.get('out', 'site_out')).resolve(); V = SITE / 'v'; V.mkdir(parents=True, exist_ok=True)
UP = KIT / 'youtube' / 'uploaded.json'
YT = {k: v['id'] for k, v in json.loads(UP.read_text(encoding='utf-8')).items()} if UP.exists() else {}


def dur(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)],
                                capture_output=True, text=True).stdout)


# 記低砌過嘅片（長度、大小、檔名）：換電腦或者喺新嘅雲端工作區，冇咗原片都可以照砌返完整網站
BUILT = HERE / 'built.json'
built = json.loads(BUILT.read_text(encoding='utf-8')) if BUILT.exists() else {}

vids = []
for n, v in enumerate(C['videos'], 1):
    src = REELS / v['slug'] / 'final.mp4'
    name = f"{n:03d}_{v['slug']}"; out = V / f'{name}.mp4'
    if not src.exists():
        b = built.get(v['slug'])
        if out.exists():
            b = dict(file=name, dur=round(dur(out)), mb=round(out.stat().st_size / 1e6, 1))
        if not b:
            print('（未出片，跳過）', v['slug']); continue
        print('（沿用之前上載咗嘅片）', v['slug'])
        vids.append(dict(n=n, file=b['file'], title=v['title'], code=v['code'], fmt=v.get('fmt', ''), ch=v.get('ch', ''),
                         yt=YT.get(v['code'], ''), dur=b['dur'], mb=b['mb']))
        continue
    if not out.exists() or out.stat().st_mtime < src.stat().st_mtime:
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(src), '-vf', 'scale=720:1280:flags=lanczos', '-c:v', 'libx264', '-preset', 'veryfast',
                        '-crf', '27', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', str(out)], check=True)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(REELS / v['slug'] / 'cover.jpg'), '-vf', 'scale=540:960', '-q:v', '4',
                        str(V / f'{name}.jpg')], check=True)
    vids.append(dict(n=n, file=name, title=v['title'], code=v['code'], fmt=v.get('fmt', ''), ch=v.get('ch', ''),
                     yt=YT.get(v['code'], ''), dur=round(dur(out)), mb=round(out.stat().st_size / 1e6, 1)))

built.update({C['videos'][x['n'] - 1]['slug']: dict(file=x['file'], dur=x['dur'], mb=x['mb']) for x in vids})
BUILT.write_text(json.dumps(built, ensure_ascii=False, indent=1), encoding='utf-8')

tpl = (HERE / 'index.tpl.html').read_text(encoding='utf-8')
rep = {'/*VIDS*/': json.dumps(vids, ensure_ascii=False), '%COUNT%': str(len(vids)), '%TOTAL%': str(C.get('total_planned', len(C['videos']))),
       '%PCT%': str(round(100 * len(vids) / max(1, C.get('total_planned', len(C['videos']))))),
       '%TITLE%': C['site_title'], '%TAG%': C.get('tag', ''), '%LEAD%': C.get('lead', ''), '%CREDIT%': C.get('credit_html', ''),
       '%HOWTO%': C.get('how_to_use', '')}
for k, v in rep.items(): tpl = tpl.replace(k, v)
(SITE / 'index.html').write_text(tpl, encoding='utf-8')
(SITE / '.nojekyll').write_text('')
print(f'✓ {len(vids)} 條片 → {SITE / "index.html"}')
