"""Auto QA: for each scene, screenshot at the end of each cue (+card), make one contact sheet per project.
   python3 qa.py <project_dir> [scene_ids...]"""
import asyncio, json, sys
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
d = Path(sys.argv[1]).resolve(); only = sys.argv[2:]
T = json.loads((d / 'timings.js').read_text().split('=', 1)[1].strip().rstrip(';'))
N = json.loads((d / 'narration.json').read_text())
async def launch(p):
    """Playwright Chromium → Chrome → Edge → CHROME_PATH，邊個開到用邊個。"""
    import os
    for opts in ({}, {"channel": "chrome"}, {"channel": "msedge"}, {"executable_path": os.environ.get("CHROME_PATH", "/usr/bin/google-chrome")}):
        try:
            return await p.chromium.launch(**opts)
        except Exception:
            continue
    raise SystemExit("開唔到瀏覽器：請行 python -m playwright install chromium")

async def main():
    shots = []
    async with async_playwright() as p:
        b = await launch(p)
        pg = await b.new_page(viewport={"width": 1080, "height": 1920})
        pg.on("pageerror", lambda e: print("PAGE ERROR:", e))
        pg.on("console", lambda m: print("LOG:", m.text) if 'bad' in m.text or 'no cue' in m.text else None)
        for sc in N['scenes']:
            if only and sc['id'] not in only: continue
            info = T['scenes'][sc['id']]
            await pg.goto((d / 'scenes' / sc['file']).as_uri() + "?render=1")
            await pg.wait_for_function("window.__ready === true", timeout=20000)
            for cid, c in info['cues'].items():
                t = round(max(c['s'] + 0.1, c['e'] - 0.15), 2)
                await pg.evaluate(f"renderAt({t})")
                f = d / 'build' / f"qa_{sc['id']}_{cid}.png"
                await pg.screenshot(path=str(f), type='png'); shots.append((f, f"{sc['id']}_{cid} {t}"))
        await b.close()
    cols = 8; rows = (len(shots) + cols - 1) // cols
    S = Image.new("RGB", (cols * 275, rows * 505), "white"); D = ImageDraw.Draw(S)
    for i, (f, lab) in enumerate(shots):
        S.paste(Image.open(f).resize((270, 480)), ((i % cols) * 275, (i // cols) * 505)); D.text(((i % cols) * 275 + 4, (i // cols) * 505 + 484), lab, fill="black")
    out = d / 'build' / 'qa_sheet.png'; S.save(out); print(out)
asyncio.run(main())
