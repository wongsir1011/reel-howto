---
name: reel-maker
description: 製作「一條片睇明」式 9:16 廣東話溫書短片（約 90 秒、仿 3D 黏土風、大字幕、截圖溫書字卡、AI 配音），並砌成影片網站。用戶要求為任何科目或課題出溫書短片、寫劇本、出片、更新網站或 YouTube 資料時使用。
---

# 一條片睇明：溫書短片製作

畫面唔係 AI 生成影片：每條片由一個 Python「spec」描述，`gen.py` 將佢轉成 HTML 動畫，瀏覽器逐格截圖，再配 AI 旁白同字幕合成 MP4。所以公式、圖表、數字都可以做到完全準確。

所有指令喺 `starter/` 資料夾入面行。Windows 用 `python`，Mac / Linux 可能要用 `python3`。

## 第一次使用

1. `python setup.py`：安裝 KaTeX、Python 套件、瀏覽器，檢查 ffmpeg，下載思源字型，開 `.env`。有 ✗ 就照提示補裝。
2. 配音：
   - MiniMax（最自然）：叫用戶自己打開 `.env` 填 `MM_KEY=`。
   - 免費試用：`.env` 改 `TTS_ENGINE=edge`。
   - **永遠唔好叫用戶將 key 貼喺對話入面，唔好 print、commit 或者放入任何交付檔。**
3. 試行示範：`python reel.py qa specs/demand_law.py` → 睇 `projects/demand_law/build/qa_sheet.png`。

## 流程（每批 5–10 條）

1. **課題地圖**：新科目先列晒課題清單（每條：編號、課題、格式），俾用戶確認。課題要跟現行官方課程（例如教育局／考評局課程及評估指引）；唔肯定就上網查。
2. **核對內容**：定義、單位、例題數字全部用 Python 計過，計算過程寫喺 spec 頂部註解。圖表數據、旁白、字卡、公式四樣要完全一致。
3. **寫劇本** `plans/scripts_<批次>.md`：每條有開場問題 → 2–4 個部分（畫面、旁白、字卡）→ 結尾 2–4 點總結，旁白約 280–320 字（≈ 90–105 秒），列出要試聽嘅讀音。**一次過俾用戶確認，確認咗先做落去。**
4. **寫 spec** `specs/<slug>.py`（照 `specs/demand_law.py` 寫）。
5. **QA**：`python reel.py qa specs/<slug>.py`，然後**用眼睇** `projects/<slug>/build/qa_sheet.png`（每句完結截一格）。要執嘅問題：
   - 出界、重疊
   - 字太細（主要內容 ≥ 50px）
   - 被字幕擋（y 1360–1530）、被 IG／YouTube 介面擋（y > 1550）
   改完再行一次 QA，直至乾淨。
6. **出片**：`python reel.py render <slug>`（每條約 4–5 分鐘，配音會收費）。
7. **檢查成品**：`python reel.py check <slug>`，睇抽格圖；然後 `python reel.py deliver <slug> "<課題名>"`，片放喺 `output/<課題名>/`。叫用戶聽一次讀音。
8. **網站**：
   - 將每條片加入 `site/config.json` 嘅 `videos`（slug、code、title、fmt、ch、hook）
   - `python reel.py site` → `site_out/`
   - 上傳去 GitHub repo，開 GitHub Pages
9. **YouTube**：
   - `python reel.py meta` → `youtube/videos.json`
   - 用戶自己行 `youtube/upload_youtube.py`（見 `youtube/README.md`）
   - 上載完將 `uploaded.json` 放入 `youtube/`，再行 `python reel.py site`

## 8 款格式（按課題揀）

每款都係：開場（問題 → 預告 → 「一條片幫你睇明！」）→ 部分 → 結尾總結。

| 格式 | 部分 | 適合 |
|---|---|---|
| 概念三幕 | 3 個概念面向 | 多面向概念 |
| 公式拆解 | 公式 → 每個符號 → 快題 | 計算公式 |
| 圖像判讀 | 睇曲線 → 睇變化 → 避陷阱 | 圖表、曲線 |
| 60 秒例題 | 題目 → 列式 → 陷阱＋答案 | 計算題 |
| 常見錯誤 | 3 個「以為係…其實係…」 | 易錯概念 |
| 比較對決 | A → B → 對決表 | 兩樣嘢比較 |
| 實驗 | 裝置 → 步驟與數據 → 誤差與改善 | 實驗題 |
| 生活解謎 | 生活現象 → 背後原理 → 考試點用 | 應用題 |

## 旁白規則

- 廣東話口語，好似補習老師；中英術語夾雜時，第一次講「demand，即係需求」，之後統一用一個講法。
- 字幕用「番」唔用「返」（例如「慳番」）。
- 數字、單位喺旁白寫中文讀法（「二十除四」「米每秒」），避免 AI 讀錯小數同負號。
- 會讀錯嘅字放 spec 嘅 `say_map`（只改配音，字幕照顯示原文），例如 `{'v-t': 'V T ', 'Qd': 'Q D'}`；個別句子用 cue 嘅 `'say'`。
- 停頓：`say` 入面加 `<#0.4#>`（秒，MiniMax 用）。

## Spec 寫法

```python
V = dict(slug='demand_law', title='需求定律', src='經濟', badge='溫書短片', say_map={...})
V['opening'] = dict(bg=OPEN_BG, cover_sub='封面副題', cues=[{'id':'a','text':...}, {'id':'b',...}, {'id':'c',...}],
                    beats=[('a', [元素, ...])])
V['acts'] = [dict(file='curve', tag='睇曲線', short='曲線', label='第一招', bg=BG[0], wipe=WP[0],
                  cues=[...], beats=[('a', [...])],
                  card=dict(hd='【標題】', rows=[('鍵：', '值 <em>重點</em>'), ...])), ...]   # 2–4 個部分
V['ending'] = dict(say=[...], rows=[('標題 <em>重點</em>', '細字'), ...], els=[...])            # rows 數目 = say 數目
```

元素（座標係 1080×1920 畫面 px）：
- `S(text, x, y, fs, bg, fg)`：貼紙
- `TX(text, x, y, fs, fg)`：大字
- `BX(html, x, y, w)`：資訊框；表格用 `THEAD('欄B','欄C') + TBL([(行名, B, C), ...])`
- `TEX(r'latex', x, y, fs)`：公式（KaTeX）
- `G(x, y, w, x=[0,80], y=[0,14], xt=[...], yt=[...], xl='x 軸', yl='y 軸', curves=[{'pts':[[x,y],...],'color':...}], fill=[...], labels=[{'x':..,'y':..,'text':..}], pts=[...], guides=[{'y':8}], draw=1.4)`：數據圖。高 = w × 560/760。`bare=True` 只畫新增部分，疊喺同一位置做逐步顯示。
- `D(x, y, w, w=原寬, h=原高, bare=True, items=[...])`：自由繪圖；items 用 `{'t':'line','pts':[...]}`、`{'t':'arrow','a':[x,y],'b':[x,y],'label':..}`、`{'t':'arc','c':[x,y],'r':..}`、`{'t':'dot','c':[x,y],'r':..}` 同 `text(x, y, 字, 大小, 顏色)`
- `DYN(name, x, y, w, h, opt)`：逐格計算嘅動畫（例如 `wave`、`projectile`、`counter`、`graphTrace`、`flow`）
- `A(art, x, y, w)`：黏土圖（例如 `car`、`bus`、`book`、`coin`、`star`、`bulb`）
- `PER(x, y, w, ...)`：人物

時間：
- `at` / `to`：`'b'`（cue 開始）、`'b.e'`（完結）、`'b@某詞'`（講到嗰個詞）、`'c-0.15'`（偏移秒數）。
- `keep=True`：留到場尾。
- `k`：入場方式（`pop` `up` `left` `zoom` `slam`）；`r`：角度；`m=['bob','float','spin']`：動作。

純文字（貼紙、字卡）唔好用 `T_e` 呢類底線寫法：會直接顯示底線。用 Te 或 Unicode 下標；底線只喺 `TEX` 入面用。

## 品質檢查清單

- [ ] 內容同官方課程一致；數字用 Python 計過
- [ ] QA 圖冇出界、重疊、被字幕或介面遮住
- [ ] 旁白數字、單位用中文讀法；`say_map` 處理咗英文縮寫
- [ ] 結尾 rows 數目 = say 數目
- [ ] 封面標題完整，副題喺卡內
- [ ] 交付時講長度同要用戶聽嘅讀音
