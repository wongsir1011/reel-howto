# 一條片睇明：溫書短片入門套件

用 AI 助手（Claude、Antigravity 等）製作 9:16 廣東話溫書短片，再砌成影片網站。

- 示範成品：[一條片睇明 DSE 物理](https://wongsir1011.github.io/dse-physics/)（100 條）
- 完整教學：[wongsir1011.github.io/reel-howto](https://wongsir1011.github.io/reel-howto/)

畫面**唔係 AI 生成影片**：每條片由一個 Python「spec」描述，程式將佢轉成 HTML 動畫，瀏覽器逐格截圖，再配 AI 旁白同字幕合成 MP4。所以公式、圖表、數字都準確。

## 要裝咩

| 軟件 | 用途 | 點裝 |
|---|---|---|
| Python 3.10+ | 主程式 | <https://www.python.org/downloads/> |
| Node.js LTS | 公式排版（KaTeX） | <https://nodejs.org> |
| ffmpeg | 合成影片 | Mac：`brew install ffmpeg`；Windows：`winget install ffmpeg` |
| 配音 key（二揀一） | 旁白 | MiniMax：<https://www.minimax.io>（收費，最自然）；或者 `.env` 寫 `TTS_ENGINE=edge`（免費） |

然後喺呢個資料夾行：

```
python setup.py
```

佢會裝埋其餘套件、瀏覽器同思源字型，並開一個 `.env`（設定檔，`.gitignore` 已經排除）。MiniMax key 兩個方法揀一個，**唔好貼俾 AI**：

1. 自己打開 `.env`，喺 `MM_KEY=` 後面填。
2. 用系統環境變數（電腦入面冇 key 檔，更安全），之後重開終端機：
   - Mac / Linux：`echo 'export MM_KEY="你的key"' >> ~/.zshrc`
   - Windows：`setx MM_KEY "你的key"`

## 保安

- 網站係 GitHub Pages 靜態頁，**唔需要亦唔會用到 key**；key 只喺本機出片時用。
- GitHub 網頁上載**唔理 `.gitignore`**：只可以上載 `site_out/` 入面嘅檔案，唔好拖成個 `starter` 上去。
- 上載任何嘢之前行 `python reel.py scan <資料夾>`；`python reel.py site` 會自動檢查 `site_out/`。
- 萬一 key 上咗 GitHub：即刻去 MiniMax 撤銷再開新嘅，刪檔案唔夠（有歷史記錄）。

## 試一條

```
python reel.py qa specs/demand_law.py     # 生成畫面 + 檢查圖（免費）
python reel.py render demand_law          # 配音 + 出片（約 4–5 分鐘）
python reel.py check demand_law           # 抽格檢查成品
python reel.py deliver demand_law "需求定律"
```

成品喺 `output/需求定律/`：`需求定律.mp4`、`需求定律.srt`、`需求定律_封面.jpg`。

## 叫 AI 幫你做

- **編程代理（Claude Code、Codex、Antigravity、Gemini CLI、Grok Build）**：用佢開呢個資料夾。規則喺 `AGENTS.md`（Gemini CLI 讀 `GEMINI.md`，內容一樣），流程喺 `.agents/skills/reel-maker/SKILL.md`。第一句叫佢「先讀 AGENTS.md 同 SKILL.md」，然後講：「幫我做 [科目] 嘅溫書短片，先列課題清單」。
- **ChatGPT／Gemini／Grok 網頁版**：上載 `AGENTS.md`、`SKILL.md` 同 `specs/demand_law.py`，叫佢寫 spec 俾你；你自己存檔同行 `python reel.py …`，再將檢查圖上載俾佢睇。詳細步驟見教學網站第 4 節路線 C。
- **Claude 網頁版**：將 `.agents/skills/reel-maker` 資料夾壓縮成 zip，喺 Claude 設定入面上載做 skill；再上載成個 starter 資料夾做專案檔案。

## 資料夾

```
reel.py          一個指令行晒流程（qa / render / check / deliver / site / meta / scan）
setup.py         第一次安裝
gen.py           spec → HTML 畫面
build.py         配音 → 字幕 → 錄影 → MP4
qa.py check.py   檢查圖
make_fonts.py    字型裁剪
elec.py          繪圖小工具（電路、箭咀、文字、表格）
shared/          動畫引擎、黏土圖、圖表
specs/           每條片一個 spec（demand_law.py、vt_graph.py 係範例）
plans/           劇本
site/            網站設定（config.json）同範本
youtube/         YouTube 標題描述同批量上載
projects/        生成嘅項目（自動開）
output/          交付嘅成品（自動開）
```

## 授權

MIT：可以自由使用、修改、商用，保留版權聲明就得。

由[香港人工智能關注組](https://www.facebook.com/groups/hongkongai)、[香港兩餸飯關注組](https://www.facebook.com/groups/ricewith2sides)版主 [Andrew](https://www.facebook.com/adminAndrewwong/) 製作。
