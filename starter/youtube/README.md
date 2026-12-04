# YouTube 批量上載

本資料夾嘅檔案：
- `upload_youtube.py`：上載腳本（喺你自己部電腦行）
- `videos.json`：每條片嘅標題、描述、標籤、播放清單（行 `python reel.py meta` 按 `site/config.json` 同 spec 生成，可以直接改）
- `make_meta.py`：生成 `videos.json` 嘅程式

## 一次性設定（約 10 分鐘）

Google Cloud 介面嘅字眼間中會改，以下係大概位置。

1. 開 <https://console.cloud.google.com/>，用**擁有 YouTube 頻道嗰個 Google 帳號**登入 → 左上角揀「新增專案」，名稱例如 `reels-uploader`。
2. 「API 和服務」→「程式庫」→ 搜尋 **YouTube Data API v3** →「啟用」。
3. 「Google Auth Platform」（或者「OAuth 同意畫面」）→「開始使用」：
   - 應用程式名稱：`Reels Uploader`；支援電郵：你自己
   - 目標對象：**外部**
   - 「目標對象」頁 →「測試使用者」→ 加入你自己個 Gmail
4. 「用戶端」→「建立用戶端」→ 應用程式類型揀 **桌面應用程式** → 建立 → **下載 JSON** → 改名做 `client_secret.json`。
5. 開一個資料夾，例如 `上載`，入面放：
   ```
   上載/
     upload_youtube.py
     videos.json
     client_secret.json
     影片/            ← 放 output/ 入面嘅原畫質片，檔名要同 videos.json 嘅 file 一樣
   ```
6. 安裝套件（要 Python 3.9 或以上）：
   ```
   pip install google-api-python-client google-auth-oauthlib
   ```

`client_secret.json` 同之後產生嘅 `token.json` 係你帳號嘅鑰匙：唔好上載去 GitHub，亦唔好傳俾人。

## 上載

只檢查檔名同資料（唔連 YouTube）：
```
cd 上載
python3 upload_youtube.py --dir 影片 --dry-run
```
先試上載一條：
```
python3 upload_youtube.py --dir 影片 --limit 1
```
（Windows 用 `python` 代替 `python3`。）
第一次會彈出瀏覽器：揀你個 YouTube 頻道 → 見到「Google 尚未驗證這個應用程式」→ 撳「繼續」（係你自己個 app）→ 允許。

試完去 YouTube Studio 檢查第一條（標題、描述、公開設定、播放清單）。冇問題就上載其餘：
```
python3 upload_youtube.py --dir 影片
```

- 已上載嘅記錄喺 `uploaded.json`，重行會自動跳過，唔會重複上載。
- 如果顯示「今日配額用完」，第二日再行同一句指令就會續上。
- 如果顯示「私隱設定同要求唔同」，即係 Google 將未驗證項目上載嘅片鎖咗做私人：腳本會自動停；去 YouTube Studio 手動改公開，或者申請 Google 驗證。
- 想先唔公開：加 `--privacy unlisted`（網站一樣可以嵌入）。

## 完成之後

將 `uploaded.json` 放返 `youtube/` 資料夾，再行 `python reel.py site`，網站就會改用 YouTube 播放（下載仍然用網站嘅檔案）。入面只有影片 ID 同標題，冇密碼。

## 備註

- 類別：教育（27）；語言：zh-HK；「為兒童而設」：否。
- `containsSyntheticMedia` 設定咗 `false`：旁白係 AI 合成嘅預設主持聲，冇模仿任何真人，亦都係卡通畫面，按 YouTube 指引通常唔使標示。想標示嘅話，將 json 入面嘅 `syntheticMedia` 改做 `true`。
- 測試模式嘅登入大約 7 日到期；到期後刪除 `token.json` 再登入一次就得。
