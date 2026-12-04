#!/usr/bin/env python3
"""一條片睇明：批量上載 YouTube（標題、描述、標籤、播放清單一次過設定）。

喺你自己部電腦行（唔係 Claude 嘅雲端工作區）：
  pip install google-api-python-client google-auth-oauthlib
  先試一條：python3 upload_youtube.py --dir "影片資料夾" --limit 1
  上載其餘：python3 upload_youtube.py --dir "影片資料夾"

- 影片資料夾入面嘅檔名要同 json 嘅 "file" 一樣（即係 Claude 交付嘅「標量與向量.mp4」等）。
- 第一次會開瀏覽器叫你登入 Google 並授權；之後用 token.json，唔使再登入。
- 已上載嘅記錄喺 uploaded.json，重行會自動跳過；配額用完會停，第二日再行就會續上。
- --dry-run：只檢查檔案同資料，唔連 YouTube。
"""
import argparse, json, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCOPES = ['https://www.googleapis.com/auth/youtube']   # 上載 + 播放清單


def auth(secret: Path, token: Path):
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from google.auth.transport.requests import Request
    from googleapiclient.discovery import build
    creds = Credentials.from_authorized_user_file(str(token), SCOPES) if token.exists() else None
    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())
    if not creds or not creds.valid:
        if not secret.exists():
            sys.exit(f'搵唔到 {secret.name}：請喺 Google Cloud Console 下載 OAuth「桌面應用程式」憑證，改名做 {secret.name} 放喺同一個資料夾。')
        creds = InstalledAppFlow.from_client_secrets_file(str(secret), SCOPES).run_local_server(port=0)
    token.write_text(creds.to_json())
    try: token.chmod(0o600)
    except OSError: pass
    return build('youtube', 'v3', credentials=creds)


def get_playlist(yt, title, desc, privacy):
    req = yt.playlists().list(part='snippet', mine=True, maxResults=50)
    while req:
        res = req.execute()
        for p in res.get('items', []):
            if p['snippet']['title'] == title:
                return p['id']
        req = yt.playlists().list_next(req, res)
    p = yt.playlists().insert(part='snippet,status', body={
        'snippet': {'title': title, 'description': desc}, 'status': {'privacyStatus': privacy}}).execute()
    print(f'＋ 開咗播放清單：{title}')
    return p['id']


def upload(yt, path: Path, v, D):
    from googleapiclient.http import MediaFileUpload
    from googleapiclient.errors import HttpError
    body = {
        'snippet': {'title': v['title'], 'description': v['description'], 'tags': v['tags'], 'categoryId': D['categoryId'],
                    'defaultLanguage': D['language'], 'defaultAudioLanguage': D['language']},
        'status': {'privacyStatus': v.get('privacy', D['privacy']), 'selfDeclaredMadeForKids': D['madeForKids'],
                   'embeddable': True, 'containsSyntheticMedia': D['syntheticMedia']},
    }
    req = yt.videos().insert(part='snippet,status', body=body, media_body=MediaFileUpload(str(path), mimetype='video/mp4', chunksize=8 * 1024 * 1024, resumable=True))
    resp, tries = None, 0
    while resp is None:
        try:
            status, resp = req.next_chunk()
            if status: print(f'   {int(status.progress() * 100)}%', end='\r', flush=True)
        except HttpError as e:
            if e.resp.status in (500, 502, 503, 504) and tries < 5:
                tries += 1; time.sleep(2 ** tries); continue
            raise
    return resp


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dir', required=True, help='放影片嘅資料夾')
    ap.add_argument('--meta', default=str(HERE / 'videos.json'))
    ap.add_argument('--limit', type=int, default=0, help='最多上載幾多條（0 = 全部）')
    ap.add_argument('--privacy', choices=['public', 'unlisted', 'private'], help='覆蓋 json 嘅預設私隱設定')
    ap.add_argument('--no-playlist', action='store_true')
    ap.add_argument('--dry-run', action='store_true')
    a = ap.parse_args()

    M = json.loads(Path(a.meta).read_text(encoding='utf-8')); D = M['defaults']
    if a.privacy: D['privacy'] = a.privacy
    vdir = Path(a.dir).expanduser()
    log_p = HERE / 'uploaded.json'
    log = json.loads(log_p.read_text(encoding='utf-8')) if log_p.exists() else {}

    todo = [v for v in M['videos'] if v['code'] not in log]
    missing = [v['file'] for v in todo if not (vdir / v['file']).exists()]
    if missing:
        sys.exit('搵唔到以下影片：\n  ' + '\n  '.join(missing))
    if a.limit: todo = todo[:a.limit]
    print(f'已上載 {len(log)} 條；今次 {len(todo)} 條（{D["privacy"]}）')
    if a.dry_run:
        for v in todo: print(f"  {v['code']:>4}  {v['file']}  →  {v['title']}")
        return

    from googleapiclient.errors import HttpError
    yt = auth(HERE / 'client_secret.json', HERE / 'token.json')
    pl = None if a.no_playlist else get_playlist(yt, M['playlist']['title'], M['playlist']['description'], D['privacy'])
    for v in todo:
        print(f"↑ {v['code']} {v['file']}")
        try:
            r = upload(yt, vdir / v['file'], v, D)
        except HttpError as e:
            if 'uploadLimitExceeded' in str(e) or 'uploadRateLimitExceeded' in str(e):
                print('\n頻道 24 小時上載上限到咗（YouTube 按頻道計，同 API 配額無關）。'
                      '\n約 24 小時後（由今日第一條上載時間計）再行同一句指令，會由下一條續上。'); break
            if 'quotaExceeded' in str(e):
                print('\nAPI 項目今日配額用完。香港時間下午四點後（太平洋時間午夜重設）再行同一句指令，會由下一條續上。'); break
            raise
        vid = r['id']; log[v['code']] = {'id': vid, 'title': v['title'], 'privacy': r['status']['privacyStatus']}
        log_p.write_text(json.dumps(log, ensure_ascii=False, indent=1), encoding='utf-8')
        print(f"✓ https://youtube.com/shorts/{vid}  （{r['status']['privacyStatus']}）")
        if r['status']['privacyStatus'] != D['privacy']:
            print('  ⚠ 私隱設定同要求唔同：可能係 API 項目未經驗證被鎖成私人。請喺 YouTube Studio 睇吓，暫停再上載。'); break
        if pl:
            try:
                yt.playlistItems().insert(part='snippet', body={'snippet': {'playlistId': pl, 'resourceId': {'kind': 'youtube#video', 'videoId': vid}}}).execute()
            except HttpError as e:
                print(f'  ⚠ 加入播放清單失敗：{e}')
    print(f'\n完成。記錄：{log_p}（將呢個檔交俾 Claude 更新網站）')


if __name__ == '__main__':
    main()
