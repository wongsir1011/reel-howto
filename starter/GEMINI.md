# 一條片睇明：溫書短片製作（AI 助手規則）

呢個資料夾用嚟製作 9:16 廣東話溫書短片同影片網站。詳細流程喺 `.agents/skills/reel-maker/SKILL.md`，開工前先讀。

## 一定要跟

- **保安**：`.env` 入面嘅 API key 永遠唔好顯示、print、commit 或者放入交付檔。唔好叫用戶將 key 貼喺對話入面，叫佢自己打開 `.env` 填，或者設定系統環境變數 `MM_KEY`。任何嘢上載或者 commit 去 GitHub 之前，行 `python reel.py scan <資料夾>`。
- **先確認**：課題清單同劇本要一次過俾用戶確認，確認咗先寫 spec 同出片。出片（配音）會收費。
- **內容準確**：定義、單位要跟現行官方課程；例題數字一律用 Python 計過，計算寫喺 spec 頂部註解。
- **自己睇圖**：每次 `python reel.py qa` 之後，打開 `projects/<slug>/build/qa_sheet.png` 用眼檢查，執好先出片。
- **用字**：廣東話口語；字幕用「番」唔用「返」；旁白數字用中文寫。
- **交付**：講長度同要用戶聽嘅讀音；唔好自己上載 YouTube（用戶自己行 `youtube/upload_youtube.py`）。

## 常用指令（喺呢個資料夾行）

```
python setup.py                      # 第一次
python reel.py qa specs/<slug>.py    # 生成 + 檢查圖（免費）
python reel.py render <slug>         # 配音 + 出片
python reel.py check <slug>          # 檢查成品
python reel.py deliver <slug> "課題"  # 複製去 output/
python reel.py site                  # 砌網站 → site_out/
python reel.py meta                  # YouTube 標題描述 → youtube/videos.json
```
