#!/usr/bin/env python3
"""
《一條片睇明》出片程式（由 reel.py render 調用，亦可以喺項目資料夾直接行）

  python build.py               # TTS 旁白 → 對時間 → 錄影 → final.mp4 + final.srt
  python build.py --estimate    # 唔用 TTS，用估算時間出無聲預覽 preview_silent.mp4
  python build.py --no-render   # 只做 TTS + timings.js + SRT（試聽讀音用）
  python build.py --only s1_q   # 只重做指定句子嘅 TTS（逗號分隔），再出片
  python build.py --tts gemini  # 臨時改用另一個 TTS 引擎（唔改 narration.json）
  python build.py --compare s1_q,s3_q   # 出片前試聽：用每個有 key 嘅引擎各讀一次 → build/compare/

TTS 引擎由 narration.json 嘅 "tts" 決定："minimax"（預設）、"gemini" 或 "edge"。
MiniMax 設定放 .env：MM_KEY、MM_VOICE、MM_GROUP（中國版要）、MM_BASE（國際版用 https://api.minimax.io）
Gemini 設定放 .env：GEMINI_KEY、GEMINI_VOICE（例如 Puck、Kore、Charon）
需要：Python 3.9+、ffmpeg/ffprobe、pip install requests playwright（edge 引擎另加 edge-tts）
"""
import argparse, asyncio, hashlib, json, os, re, shutil, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
CUE_DIR = BUILD / "cues"
W, H = 1080, 1920

PAUSE_PUNCT = "，。！？：；、"
STRIP_TAIL = "，。；：、"


# ---------------------------------------------------------------- helpers
def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", **kw)
    if r.returncode != 0:
        sys.stderr.write(r.stderr[-3000:])
        raise SystemExit(f"command failed: {' '.join(map(str, cmd[:6]))} ...")
    return r.stdout


def need(tool):
    if not shutil.which(tool):
        raise SystemExit(f"搵唔到 {tool}，請先安裝並加入 PATH。")


def probe_duration(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
               "-of", "default=nw=1:nk=1", str(path)])
    return float(out.strip())


def cue_text(cue):
    """Text shown on screen / in SRT."""
    return "".join(cue["quote"]) if "quote" in cue else cue.get("text", "")


SAY_MAP = {}  # global homophone fixes from narration.json "say_map", e.g. {"秦": "巡"}


def cue_say(cue):
    """Text sent to TTS (may contain homophone fixes)."""
    s = cue.get("say") or cue_text(cue)
    for k, v in SAY_MAP.items():
        s = s.replace(k, v)
    return s


def weight(s):
    return len(s) + 1.6 * sum(s.count(p) for p in PAUSE_PUNCT)


def estimate_duration(text):
    # 約 6.5 字/秒（+18% 語速），標點停頓另計
    n = len(re.sub(r"[「」\s]", "", text))
    pauses = sum(text.count(p) for p in PAUSE_PUNCT)
    return n * 0.155 + pauses * 0.11 + 0.15


def split_subs(text, maxlen=13):
    """Split narration into subtitle chunks (one line each, ≤ maxlen CJK chars)."""
    pieces = re.findall(r"[^，。！？：；]+[，。！？：；]?", text)   # 「、」唔斷句，保持並列詞一齊
    pieces = [p for p in pieces if p.strip()]
    for i in range(len(pieces) - 2, -1, -1):   # 「三，」呢類得一兩個字嘅碎片併入下一句
        if len(pieces[i].strip()) <= 2: pieces[i:i + 2] = [pieces[i] + pieces[i + 1]]
    out = []
    for p in pieces:
        core = p.rstrip(PAUSE_PUNCT)
        if len(core) > maxlen + 1:  # split long piece at midpoint
            mid = (len(core) + 1) // 2
            q = core.find("「")
            dots = [i + 1 for i, ch in enumerate(core) if ch == "、" and 4 <= i + 1 <= len(core) - 4]
            if 4 <= q <= len(core) - 4:  # prefer breaking before a quoted term
                mid = q
            elif dots:                    # or right after a 「、」 near the middle
                mid = min(dots, key=lambda i: abs(i - mid))
            # 唔好喺英文字中間斷（例如 elastic collision）：移去最近嘅空格／中英交界
            #   公式字元（下標、上標、希臘字母）都當英文處理，例如 n₁ sin θ₁、Δy
            lat = lambda ch: (ch.isascii() and (ch.isalnum() or ch in " -+=/'.")) or ch in "₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺θλΔπμΩαβγ"
            if 0 < mid < len(core) and lat(core[mid - 1]) and lat(core[mid]):
                cands = [i for i in range(1, len(core)) if not (lat(core[i - 1]) and lat(core[i]))]
                if not cands:                       # 成句都係英文術語：唔斷
                    out.append(p); continue
                # 優先喺空格旁邊斷（唔好將「等於」拆開）
                mid = min(cands, key=lambda i: abs(i - mid) + (0 if " " in (core[i - 1], core[i]) else 3))
            elif 0 < mid < len(core) and not lat(core[mid - 1]) and not lat(core[mid]):
                # 中文字中間：如果附近有中英交界（例如「θ₁ 等於」），改喺交界斷，唔好拆開「等於」
                near = [i for i in range(max(1, mid - 2), min(len(core), mid + 3)) if lat(core[i - 1]) != lat(core[i])]
                if near: mid = min(near, key=lambda i: abs(i - mid))
            out += ["\x00" + core[:mid].rstrip(), "\x00" + core[mid:].lstrip() + p[len(core):]]
        else:
            out.append(p)
    merged = []
    for p in out:
        nomerge = p.startswith("\x00")
        p = p.lstrip("\x00")
        if merged and not nomerge and len((merged[-1] + p).rstrip(PAUSE_PUNCT)) <= maxlen \
                and merged[-1][-1:] in "，、：":
            merged[-1] += p
        else:
            merged.append(p)
    return merged


def display(s):
    s = s.strip()
    while s and s[-1] in STRIP_TAIL:
        s = s[:-1]
    return s


# ---------------------------------------------------------------- TTS
def load_env():
    f = ROOT / ".env"
    if f.exists():
        for line in f.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.strip().startswith("#"):
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip())


def trim_silence(src, out):
    """Cut leading/trailing silence that TTS engines add; output 48k mono wav."""
    af = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,"
          "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse")
    run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-af", af, "-ar", "48000", "-ac", "1", str(out)])


def tts_minimax(text, out_mp3, cfg):
    import requests
    base = os.environ.get("MM_BASE", "https://api.minimaxi.com").rstrip("/")
    url = f"{base}/v1/t2a_v2"
    if os.environ.get("MM_GROUP"):
        url += f"?GroupId={os.environ['MM_GROUP']}"
    body = {"model": cfg.get("mm_model", "speech-2.8-hd"), "text": text, "stream": False,
            "voice_setting": {"voice_id": os.environ["MM_VOICE"], "speed": cfg.get("mm_speed", 1.05),
                              "vol": 1.0, "pitch": 0},
            "audio_setting": {"sample_rate": 44100, "bitrate": 128000, "format": "mp3", "channel": 1},
            "language_boost": "Chinese,Yue", "output_format": "hex"}
    r = requests.post(url, headers={"Authorization": f"Bearer {os.environ['MM_KEY']}"},
                      json=body, timeout=120).json()
    if r.get("base_resp", {}).get("status_code") != 0:
        raise RuntimeError(f"MiniMax TTS failed: {r.get('base_resp')}")
    Path(out_mp3).write_bytes(bytes.fromhex(r["data"]["audio"]))


def tts_gemini(text, out_audio, cfg, quote=False):
    """Gemini TTS (Interactions API). Writes a WAV file; falls back to the older generateContent API."""
    import base64, requests
    key = os.environ["GEMINI_KEY"]
    model = cfg.get("gemini_model", "gemini-3.8-flash-tts")
    voice = os.environ.get("GEMINI_VOICE", cfg.get("gemini_voice", "Puck"))
    style = cfg.get("gemini_quote_style" if quote else "gemini_style") or (
        "用香港粵語（廣東話）讀音朗讀文言文，每個字讀清楚，但語速正常偏快，句與句之間停頓要短，唔好拖長尾音。" if quote else
        "用香港粵語（廣東話）口語講，語氣輕鬆、似同朋友傾偈，語速稍快。")
    base = "https://generativelanguage.googleapis.com/v1beta"
    body = {"model": model,
            "input": [{"type": "user_input", "content": [{"type": "text", "text": text,
                       "annotations": [{"type": "speech_metadata", "style": style}]}]}],
            "response_format": {"type": "audio"},
            "generation_config": {"speech_config": [{"voice": voice}]}}
    r = requests.post(f"{base}/interactions", headers={"x-goog-api-key": key}, json=body, timeout=180)
    if r.status_code == 200:
        audio = [c for st in r.json().get("steps", []) if st.get("type") == "model_output"
                 for c in st.get("content", []) if c.get("type") == "audio"]
        if not audio:
            raise RuntimeError(f"Gemini TTS: no audio in response: {str(r.json())[:300]}")
        Path(out_audio).write_bytes(base64.b64decode(audio[-1]["data"]))   # WAV, 24 kHz mono
        return
    if r.status_code not in (400, 404) or "API_KEY" in r.text:
        raise RuntimeError(f"Gemini TTS failed ({r.status_code}): {r.text[:300]}")
    # fallback: older generateContent API (raw 24 kHz 16-bit PCM)
    legacy = cfg.get("gemini_legacy_model", "gemini-2.5-flash-preview-tts")
    body = {"contents": [{"parts": [{"text": f"{style}\n\n{text}"}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    r = requests.post(f"{base}/models/{legacy}:generateContent", headers={"x-goog-api-key": key}, json=body, timeout=180)
    if r.status_code != 200:
        raise RuntimeError(f"Gemini TTS failed ({r.status_code}): {r.text[:300]}")
    pcm = Path(out_audio).with_suffix(".pcm")
    pcm.write_bytes(base64.b64decode(r.json()["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]))
    run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", str(pcm), str(out_audio)])


async def tts_edge(text, out_mp3, cfg):
    import edge_tts
    await edge_tts.Communicate(text, cfg.get("voice", "zh-HK-HiuMaanNeural"),
                               rate=cfg.get("rate", "+18%")).save(str(out_mp3))


ENGINE_KEYS = {"minimax": ("MM_KEY", "MM_VOICE"), "gemini": ("GEMINI_KEY",), "edge": ()}


def engine_sig(engine, cfg):
    if engine == "minimax":
        return f"mm|{os.environ['MM_VOICE']}|{cfg.get('mm_model', 'speech-2.8-hd')}|{cfg.get('mm_speed', 1.05)}"
    if engine == "gemini":
        return (f"gm|{os.environ.get('GEMINI_VOICE', cfg.get('gemini_voice', 'Puck'))}|"
                f"{cfg.get('gemini_model', 'gemini-3.8-flash-tts')}|{cfg.get('gemini_style')}|{cfg.get('gemini_quote_style')}")
    return f"edge|{cfg.get('voice')}|{cfg.get('rate')}"


def synth(engine, cue, out_wav, cfg):
    """Synthesise one cue with one engine → trimmed 48 kHz mono WAV."""
    say = cue_say(cue)
    raw = out_wav.with_name(out_wav.stem + "_raw" + (".mp3" if engine != "gemini" else ".wav"))
    for attempt in range(8):
        try:
            if engine == "minimax":
                tts_minimax(say, raw, cfg)
            elif engine == "gemini":
                tts_gemini(say, raw, cfg, quote="quote" in cue)
            else:
                asyncio.run(tts_edge(say, raw, cfg))
            break
        except Exception as e:
            msg = str(e)
            if "per day" in msg:
                raise SystemExit("DAILY_QUOTA: " + msg[:200])
            limited = "429" in msg or "rate limit" in msg.lower()
            if attempt == 7 or (attempt >= 2 and not limited):
                raise
            m = re.search(r"retry in (\d+(?:\.\d+)?)s", msg)
            wait = float(m.group(1)) + 2 if m else (20 if limited else 3)   # Gemini Tier 1: 10 requests/minute
            print(f"    {'rate limit' if limited else 'retry'}, wait {wait:.0f}s")
            time.sleep(wait)
    trim_silence(raw, out_wav)


def tts_all(cfg, only=None):
    engine = cfg.get("tts", "minimax")
    load_env()
    for k in ENGINE_KEYS[engine]:
        if not os.environ.get(k):
            raise SystemExit(f"搵唔到 {k}（{engine} 引擎需要）：喺 .env 填，或者設定系統環境變數 {k}")
    sig = engine_sig(engine, cfg)
    CUE_DIR.mkdir(parents=True, exist_ok=True)
    jobs = []
    for sc in cfg["scenes"]:
        for cue in sc["cues"]:
            if "hold" in cue:
                continue
            key = hashlib.md5(f"{sig}|{cue_say(cue)}".encode()).hexdigest()[:10]
            name = f"{sc['id']}_{cue['id']}"
            wav = CUE_DIR / f"{name}_{engine}_{key}.wav"
            cue["_audio"] = wav
            if (only and name in only) or not wav.exists():
                jobs.append((cue, wav))
    for i, (cue, wav) in enumerate(jobs, 1):
        print(f"  TTS[{engine}] {i}/{len(jobs)}: {cue_say(cue)[:24]}…")
        synth(engine, cue, wav, cfg)


def compare(cfg, names):
    """Read the given cues with every engine that has keys in .env → build/compare/<cue>_<engine>.mp3"""
    load_env()
    out = BUILD / "compare"
    out.mkdir(parents=True, exist_ok=True)
    engines = [e for e in ("minimax", "gemini") if all(os.environ.get(k) for k in ENGINE_KEYS[e])]
    if not engines:
        raise SystemExit(".env 未有任何 TTS key")
    cues = {f"{sc['id']}_{c['id']}": c for sc in cfg["scenes"] for c in sc["cues"] if "hold" not in c}
    for n in names:
        if n not in cues:
            raise SystemExit(f"冇呢句：{n}（可用：{', '.join(cues)}）")
        for e in engines:
            wav = out / f"{n}_{e}.wav"
            print(f"  {n} ← {e}")
            synth(e, cues[n], wav, cfg)
            run(["ffmpeg", "-y", "-v", "error", "-i", str(wav), "-b:a", "128k", str(wav.with_suffix(".mp3"))])
    print("試聽檔：", ", ".join(sorted(p.name for p in out.glob("*.mp3") if "_raw" not in p.name)))


# ---------------------------------------------------------------- timeline
def build_timeline(cfg, use_audio):
    fps, gap = cfg["fps"], cfg["gap"]
    timings, srt_items, audio_events = {"fps": fps, "scenes": {}}, [], []
    offset = 0.0
    for sc in cfg["scenes"]:
        t = sc.get("lead", 0.5)
        cues, subs, quotes = {}, [], {}
        for cue in sc["cues"]:
            if "hold" in cue:
                dur = cue["hold"]
                cues[cue["id"]] = {"s": round(t, 3), "e": round(t + dur, 3)}
                if cue.get("ding"):
                    audio_events.append(("ding", None, offset + t))
                t += dur
                continue
            dur = probe_duration(cue["_audio"]) if use_audio else estimate_duration(cue_say(cue))
            if use_audio:
                audio_events.append(("cue", cue["_audio"], offset + t))
            s, e = t, t + dur
            cues[cue["id"]] = {"s": round(s, 3), "e": round(e, 3), "text": cue_text(cue)}
            # sub-chunks, timed proportionally by weight
            parts = cue["quote"] if "quote" in cue else split_subs(cue["text"])
            tot = sum(weight(p) for p in parts)
            acc = s
            items = []
            for p in parts:
                d = dur * weight(p) / tot
                items.append({"s": round(acc, 3), "e": round(acc + d, 3), "text": p.strip() if "quote" in cue else display(p)})
                acc += d
            if "quote" in cue:
                quotes[cue["id"]] = items
            else:
                subs += items
            for it in items:
                srt_items.append((offset + it["s"], offset + it["e"], it["text"]))
            t = e + gap + (0.15 if "quote" in cue else 0)
        t = t - gap + sc.get("tail", 0.25)
        nframes = round(t * fps)
        dur_scene = nframes / fps
        timings["scenes"][sc["id"]] = {
            "offset": round(offset, 3), "duration": dur_scene, "frames": nframes,
            "cues": cues, "subs": subs, "quotes": quotes,
        }
        offset += dur_scene
    timings["total"] = round(offset, 3)
    return timings, srt_items, audio_events


def fmt_srt(t):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


def write_srt(items, path):
    lines = []
    for i, (s, e, txt) in enumerate(items, 1):
        lines += [str(i), f"{fmt_srt(s)} --> {fmt_srt(e)}", txt, ""]
    path.write_text("\n".join(lines), encoding="utf-8")


# ---------------------------------------------------------------- audio
def make_ding(path):
    expr = ("0.35*sin(2*PI*1568*t)*exp(-5*t)+0.18*sin(2*PI*2349*t)*exp(-7*t)"
            "+0.10*sin(2*PI*3136*t)*exp(-9*t)")
    run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi",
         "-i", f"aevalsrc={expr}:s=48000:d=1.2", "-ac", "1", str(path)])


def mix_audio(events, total, out):
    ding = BUILD / "ding.wav"
    make_ding(ding)
    inputs, filters, labels = [], [], []
    for i, (kind, path, at) in enumerate(events):
        inputs += ["-i", str(ding if kind == "ding" else path)]
        ms = int(round(at * 1000))
        vol = "0.55" if kind == "ding" else "1.0"
        filters.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=mono,"
                       f"volume={vol},adelay={ms}:all=1[a{i}]")
        labels.append(f"[a{i}]")
    filters.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0:dropout_transition=0,"
                   f"apad,atrim=0:{total:.3f},loudnorm=I=-15:TP=-1.5:LRA=11[out]")
    run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(filters),
         "-map", "[out]", "-ar", "48000", "-ac", "2", str(out)])


# ---------------------------------------------------------------- render
async def render_video(cfg, timings, out_path):
    from playwright.async_api import async_playwright
    fps = cfg["fps"]
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-framerate", str(fps),
         "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
         "-pix_fmt", "yuv420p", "-r", str(fps), str(out_path)],
        stdin=subprocess.PIPE)
    async with async_playwright() as p:
        browser = None
        for opts in ({}, {"channel": "chrome"}, {"channel": "msedge"},
                     {"executable_path": os.environ.get("CHROME_PATH", "/usr/bin/google-chrome")}):
            try:
                browser = await p.chromium.launch(**opts)
                break
            except Exception:
                continue
        if not browser:
            raise SystemExit("開唔到 Chromium/Chrome/Edge：請行 python -m playwright install chromium")
        page = await browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        total = sum(s["frames"] for s in timings["scenes"].values())
        done, t0 = 0, time.time()
        for sc in cfg["scenes"]:
            info = timings["scenes"][sc["id"]]
            await page.goto((ROOT / "scenes" / sc["file"]).as_uri() + "?render=1")
            await page.wait_for_function("window.__ready === true", timeout=20000)
            for i in range(info["frames"]):
                await page.evaluate(f"window.renderAt({i / fps})")
                ff.stdin.write(await page.screenshot(type="jpeg", quality=93))
                done += 1
                if done % 150 == 0:
                    el = time.time() - t0
                    print(f"  frame {done}/{total}  ({el:.0f}s, ETA {el / done * (total - done):.0f}s)")
        await browser.close()
    ff.stdin.close()
    if ff.wait() != 0:
        raise SystemExit("ffmpeg encode failed")


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--estimate", action="store_true", help="skip TTS, silent preview")
    ap.add_argument("--no-render", action="store_true")
    ap.add_argument("--only", default="", help="redo TTS for these cues, e.g. s1_q,s3_q")
    ap.add_argument("--tts", choices=["minimax", "gemini", "edge"], help="override narration.json tts engine")
    ap.add_argument("--compare", default="", help="audition cues with every engine, e.g. s1_q,s3_q")
    args = ap.parse_args()
    need("ffmpeg"); need("ffprobe")
    BUILD.mkdir(exist_ok=True)
    cfg = json.loads((ROOT / "narration.json").read_text(encoding="utf-8"))
    SAY_MAP.update(cfg.get("say_map", {}))
    if args.tts:
        cfg["tts"] = args.tts
    if args.compare:
        compare(cfg, [x for x in args.compare.split(",") if x])
        return

    use_audio = not args.estimate
    if use_audio:
        print(f"1/4 {cfg.get('tts', 'minimax')} 生成旁白…")
        tts_all(cfg, set(filter(None, args.only.split(","))))
    print("2/4 計時間軸…")
    timings, srt_items, events = build_timeline(cfg, use_audio)
    (ROOT / "timings.js").write_text(
        "// generated by build.py\nwindow.TIMINGS = " + json.dumps(timings, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8")
    srt_path = ROOT / ("final.srt" if use_audio else "preview.srt")
    write_srt(srt_items, srt_path)
    print(f"    總長 {timings['total']:.1f} 秒 → {srt_path.name}")
    if args.no_render:
        return

    print("3/4 逐格錄影（需時幾分鐘）…")
    silent = BUILD / "video_silent.mp4"
    asyncio.run(render_video(cfg, timings, silent))

    print("4/4 合成…")
    if use_audio:
        wav = BUILD / "narration.wav"
        mix_audio(events, timings["total"], wav)
        run(["ffmpeg", "-y", "-v", "error", "-i", str(silent), "-i", str(wav),
             "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
             "-shortest", "-movflags", "+faststart", str(ROOT / "final.mp4")])
        # IG cover: a frame from the title cover at the very start
        run(["ffmpeg", "-y", "-v", "error", "-ss", "1.0", "-i", str(ROOT / "final.mp4"), "-frames:v", "1", "-q:v", "2", str(ROOT / "cover.jpg")])
        print("完成：final.mp4 + final.srt + cover.jpg")
    else:
        shutil.copy(silent, ROOT / "preview_silent.mp4")
        print("完成：preview_silent.mp4 + preview.srt（無聲預覽）")


if __name__ == "__main__":
    main()
