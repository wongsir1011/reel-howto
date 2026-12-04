#!/usr/bin/env python3
"""由 site/config.json + 每條片嘅 spec 生成 YouTube 標題、描述、標籤 → youtube/videos.json
行 python reel.py meta；之後用 upload_youtube.py 批量上載（見 youtube/README.md）。

描述會自動列出每個部分（spec 嘅 acts）同結尾總結，加網站連結同 hashtag。
YouTube 標題唔收 < >，會自動換成全形。"""
import json, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent; KIT = HERE.parent
C = json.loads((KIT / 'site' / 'config.json').read_text(encoding='utf-8')); Y = C['youtube']
sys.path.insert(0, str(KIT))
import gen  # noqa: E402  元素函數（A、S、TEX…）


def load_spec(slug):
    for f in (KIT / 'specs').glob('*.py'):
        if re.search(rf"slug\s*=\s*['\"]{re.escape(slug)}['\"]", f.read_text(encoding='utf-8')):
            ns = {k: getattr(gen, k) for k in ('A', 'PER', 'S', 'TX', 'BX', 'BUB', 'TEX', 'DYN', 'G', 'D')}
            import elec; ns.update({k: getattr(elec, k) for k in dir(elec) if not k.startswith('_')})
            exec(f.read_text(encoding='utf-8'), ns); return ns['V']
    return None


strip = lambda h: re.sub(r'<[^>]+>', '', h)
safe = lambda t: t.replace('<', '＜').replace('>', '＞')
out = []
for v in C['videos']:
    V = load_spec(v['slug'])
    if not V: print('搵唔到 spec：', v['slug']); continue
    title = safe(f"{v['title']}｜{v['hook']}｜{Y['series']} {v['code']}")[:100]
    parts = '\n'.join(f"▸ {a.get('tag', a.get('short', ''))}" for a in V['acts'])
    summ = '\n'.join(f"{i}. {strip(r[0] if isinstance(r, (list, tuple)) else r)}" for i, r in enumerate(V['ending']['rows'], 1))
    desc = safe(f"{v['hook']}\n\n【{v['title']}】{v.get('ch', '')}\n{parts}\n\n📌 重點總結\n{summ}\n\n全部影片：{C.get('site_url', '')}\n\n{Y.get('hashtags', '')}")
    out.append({'code': v['code'], 'file': f"{v['title']}.mp4", 'title': title, 'description': desc[:4900],
                'tags': Y.get('tags', []) + [v['title']]})
M = {'defaults': {'privacy': Y.get('privacy', 'public'), 'categoryId': '27', 'language': Y.get('language', 'zh-HK'),
                  'madeForKids': False, 'syntheticMedia': False},
     'playlist': {'title': Y.get('playlist', Y['series']), 'description': C.get('lead', '')}, 'videos': out}
(HERE / 'videos.json').write_text(json.dumps(M, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'✓ {len(out)} 條 → {HERE / "videos.json"}')
