#!/usr/bin/env python3
"""砌手把手 PDF：python3 build.py → guide-antigravity.pdf、guide-codex.pdf、guide-grok.pdf、guide-claude.pdf
guide.tpl.html 用 {{#ag,cx}}…{{/}} 標示只屬某幾個版本嘅內容（可以巢狀），{{AI}} 等係變數。"""
import re, sys, asyncio
from pathlib import Path
HERE = Path(__file__).resolve().parent
ED = {
 'ag': dict(AI='Antigravity', ED='Antigravity 版', TOOL='Google Antigravity', ACCTS='Google、GitHub、MiniMax、YouTube', out='guide-antigravity'),
 'cx': dict(AI='Codex', ED='ChatGPT Codex 版', TOOL='ChatGPT Codex', ACCTS='ChatGPT、Google、GitHub、MiniMax、YouTube', out='guide-codex'),
 'gk': dict(AI='Grok', ED='Grok 網頁版', TOOL='Grok 網頁版', ACCTS='Grok、Google、GitHub、MiniMax、YouTube', out='guide-grok'),
}
TOK = re.compile(r'\{\{#([a-z,]+)\}\}|\{\{/\}\}')

def render(tpl, ed):
    out, stack, pos = [], [True], 0
    for m in TOK.finditer(tpl):
        if all(stack): out.append(tpl[pos:m.start()])
        if m.group(1): stack.append(ed in m.group(1).split(','))
        else:
            stack.pop()
            if not stack: sys.exit('多咗 {{/}}')
        pos = m.end()
    if len(stack) != 1: sys.exit('少咗 {{/}}')
    out.append(tpl[pos:])
    s = ''.join(out)
    for k, v in ED[ed].items(): s = s.replace('{{%s}}' % k, v)
    left = re.findall(r'\{\{[^}]*\}\}', s)
    if left: sys.exit(f'{ed}: 未處理 {left[:3]}')
    return s

async def pdf(src, dst):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        await pg.goto(src.as_uri()); await pg.wait_for_timeout(800)
        foot = ('<div style="width:100%;font-size:8px;color:#8a96a6;font-family:Noto Sans CJK HK;padding:0 16mm;'
                'display:flex;justify-content:space-between"><span>一條片睇明 · 從零開始手把手版 · ' + await pg.evaluate('document.title.split("（")[1].replace("）","")') +
                '</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>')
        await pg.pdf(path=str(dst), format='A4', print_background=True, display_header_footer=True,
                     header_template='<div></div>', footer_template=foot,
                     margin={'top': '16mm', 'bottom': '18mm', 'left': '16mm', 'right': '16mm'})
        await b.close()

if __name__ == '__main__':
    tpl = (HERE / 'guide.tpl.html').read_text(encoding='utf-8')
    jobs = []
    for ed, v in ED.items():
        h = HERE / f"{v['out']}.html"; h.write_text(render(tpl, ed), encoding='utf-8'); jobs.append(h)
    if (HERE / 'guide-claude.html').exists(): jobs.append(HERE / 'guide-claude.html')
    for h in jobs:
        asyncio.run(pdf(h, h.with_suffix('.pdf'))); print('✓', h.with_suffix('.pdf').name)
