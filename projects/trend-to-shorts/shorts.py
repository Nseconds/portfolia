#!/usr/bin/env python3
"""
Trend-to-Shorts agent (GTA 6 edition)
-------------------------------------
Finds what people are talking about, writes an ORIGINAL short script about it,
renders a 9:16 video with original graphics + voice, and waits for a human to
approve before anything is uploaded.

  python shorts.py trends                      # see current topics
  python shorts.py make                        # make 1 short from the top trend
  python shorts.py make --topic "GTA 6 map size rumours" --voice gtts
  python shorts.py approve out/2026-12-06-gta-6-map-size   # uploads as PRIVATE
  python shorts.py approve out/... --public    # only when you're sure

It never downloads or re-uploads other people's videos. Trend data is used only
to choose a topic; the script, visuals and voice are generated fresh.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import textwrap
from pathlib import Path

import requests
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
OUT = Path(__file__).parent / "out"
UA = {"User-Agent": "trend-to-shorts/1.0 (portfolio project)"}

SAMPLE_TRENDS = [
    {"topic": "GTA 6 release date and what is confirmed so far", "source": "sample", "score": 100},
    {"topic": "GTA 6 Vice City map size compared to GTA 5", "source": "sample", "score": 90},
    {"topic": "GTA 6 trailer details most fans missed", "source": "sample", "score": 80},
    {"topic": "Lucia and Jason: what we know about GTA 6 protagonists", "source": "sample", "score": 70},
]


# ----------------------------------------------------------------- trends
def youtube_trends(query: str, key: str, n: int = 10) -> list[dict]:
    after = (dt.datetime.utcnow() - dt.timedelta(days=3)).strftime("%Y-%m-%dT%H:%M:%SZ")
    r = requests.get(
        "https://www.googleapis.com/youtube/v3/search",
        params={"part": "snippet", "q": query, "type": "video", "order": "viewCount", "publishedAfter": after,
                "maxResults": n, "key": key, "relevanceLanguage": "en"},
        timeout=15,
    )
    r.raise_for_status()
    return [{"topic": i["snippet"]["title"], "source": "youtube", "score": n - k} for k, i in enumerate(r.json().get("items", []))]


def reddit_trends(sub: str = "GTA6", n: int = 10) -> list[dict]:
    r = requests.get(f"https://www.reddit.com/r/{sub}/top.json?t=day&limit={n}", headers=UA, timeout=15)
    r.raise_for_status()
    posts = r.json()["data"]["children"]
    return [{"topic": p["data"]["title"], "source": "reddit", "score": p["data"].get("score", 0)} for p in posts if not p["data"].get("stickied")]


def get_trends(query: str = "GTA 6") -> list[dict]:
    found: list[dict] = []
    key = os.getenv("YOUTUBE_API_KEY")
    for name, fn in (("youtube", lambda: youtube_trends(query, key) if key else []), ("reddit", reddit_trends)):
        try:
            found += fn()
        except Exception as e:
            print(f"  ({name} trends unavailable: {type(e).__name__})", file=sys.stderr)
    return found or SAMPLE_TRENDS


# ----------------------------------------------------------------- script
SYSTEM = """You write ORIGINAL 30-45 second YouTube Shorts scripts about video game news.
Rules: no copying other creators' wording; clearly separate CONFIRMED facts from RUMOURS;
never invent official announcements, dates or quotes; if unsure, say it's unconfirmed.
Return JSON only: {"title": str (<70 chars, no clickbait lies), "hook": str (first 2 seconds),
"beats": [{"text": str (one spoken sentence), "caption": str (<=6 words on screen)}] (5-7 beats),
"cta": str, "hashtags": [str], "description": str}"""


def ask_llm(prompt: str) -> str | None:
    g, q, a = os.getenv("GEMINI_API_KEY"), os.getenv("GROQ_API_KEY"), os.getenv("ANTHROPIC_API_KEY")
    try:
        if g:
            r = requests.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={g}",
                json={"systemInstruction": {"parts": [{"text": SYSTEM}]}, "contents": [{"parts": [{"text": prompt}]}],
                      "generationConfig": {"responseMimeType": "application/json", "temperature": 0.9}}, timeout=60)
            r.raise_for_status()
            return r.json()["candidates"][0]["content"]["parts"][0]["text"]
    except Exception as e:
        print(f"  (gemini failed: {e})", file=sys.stderr)
    try:
        if q:
            r = requests.post("https://api.groq.com/openai/v1/chat/completions", headers={"Authorization": f"Bearer {q}"},
                              json={"model": "llama-3.3-70b-versatile", "response_format": {"type": "json_object"},
                                    "messages": [{"role": "system", "content": SYSTEM}, {"role": "user", "content": prompt}]}, timeout=60)
            r.raise_for_status()
            return r.json()["choices"][0]["message"]["content"]
    except Exception as e:
        print(f"  (groq failed: {e})", file=sys.stderr)
    try:
        if a:
            r = requests.post("https://api.anthropic.com/v1/messages",
                              headers={"x-api-key": a, "anthropic-version": "2023-06-01"},
                              json={"model": "claude-haiku-5-5", "max_tokens": 1200, "system": SYSTEM,
                                    "messages": [{"role": "user", "content": prompt}]}, timeout=60)
            r.raise_for_status()
            return r.json()["content"][0]["text"]
    except Exception as e:
        print(f"  (anthropic failed: {e})", file=sys.stderr)
    return None


def template_script(topic: str) -> dict:
    short = re.sub(r"\s+", " ", topic).strip()
    return {
        "title": (short[:60] + " — quick breakdown")[:70],
        "hook": f"Everyone's talking about {short}. Here's the 30-second version.",
        "beats": [
            {"text": f"Let's start with what Rockstar has actually confirmed about {short}.", "caption": "What's CONFIRMED"},
            {"text": "Official trailers and the Rockstar Newswire are the only sources that count as confirmed.", "caption": "Official sources only"},
            {"text": "Everything else you see online right now is a rumour until Rockstar says otherwise.", "caption": "Rumours ≠ facts"},
            {"text": "The smart move is to watch for the next official trailer or Newswire post.", "caption": "Watch official channels"},
            {"text": "I'll update you the moment anything new is confirmed.", "caption": "Updates coming"},
        ],
        "cta": "Follow for no-hype GTA 6 updates.",
        "hashtags": ["#GTA6", "#GTAVI", "#Rockstar", "#Gaming", "#Shorts"],
        "description": f"A short, no-hype breakdown of {short}. Confirmed facts vs rumours. Original commentary and graphics.",
        "_generated_by": "template (add GEMINI_API_KEY or GROQ_API_KEY for AI-written scripts)",
    }


def write_script(topic: str) -> dict:
    raw = ask_llm(f"Topic trending right now: {topic}\nWrite the Short.")
    if raw:
        m = re.search(r"\{.*\}", raw, re.S)
        try:
            s = json.loads(m.group(0) if m else raw)
            if s.get("beats"):
                s["_generated_by"] = "llm"
                return s
        except Exception:
            pass
    return template_script(topic)


# ----------------------------------------------------------------- visuals
PALETTES = [((255, 95, 162), (255, 166, 0)), ((0, 194, 255), (140, 82, 255)), ((255, 61, 113), (79, 23, 135)), ((32, 227, 178), (41, 128, 254))]


def font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont:
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
              "C:/Windows/Fonts/arialbd.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def gradient(c1, c2) -> Image.Image:
    top = Image.new("RGB", (1, 2))
    top.putpixel((0, 0), c1)
    top.putpixel((0, 1), c2)
    return top.resize((W, H), Image.BICUBIC)


def draw_wrapped(d: ImageDraw.ImageDraw, text: str, y: int, size: int, width: int, fill=(255, 255, 255), stroke=6) -> int:
    f = font(size)
    for line in textwrap.wrap(text, width):
        tw = d.textlength(line, font=f)
        d.text(((W - tw) / 2, y), line, font=f, fill=fill, stroke_width=stroke, stroke_fill=(10, 10, 20))
        y += int(size * 1.25)
    return y


def render_frame(i: int, n: int, caption: str, sub: str, pal) -> Image.Image:
    img = gradient(*pal)
    d = ImageDraw.Draw(img, "RGBA")
    # original abstract "city at sunset" motif: sun, palm-ish bars, skyline blocks
    d.ellipse((W / 2 - 330, 300, W / 2 + 330, 960), fill=(255, 230, 120, 170))
    for k in range(9):
        d.rectangle((0, 560 + k * 46, W, 560 + k * 46 + 14), fill=(*pal[1], 120))
    import random
    rnd = random.Random(i)
    x = 0
    while x < W:
        bw, bh = rnd.randint(60, 140), rnd.randint(180, 520)
        d.rectangle((x, 1100 - bh, x + bw, 1100), fill=(20, 12, 40, 235))
        x += bw + rnd.randint(4, 14)
    d.rectangle((0, 1100, W, H), fill=(16, 10, 32, 255))
    img = img.filter(ImageFilter.GaussianBlur(0.6))
    d = ImageDraw.Draw(img, "RGBA")
    d.rounded_rectangle((60, 1160, W - 60, 1800), 40, fill=(0, 0, 0, 120))
    cap = caption.upper()
    size, wrap = (86, 16) if len(cap) <= 32 else (64, 22) if len(cap) <= 60 else (52, 28)
    y = draw_wrapped(d, cap, 1200, size, wrap)
    draw_wrapped(d, sub, y + 20, 42, 36, fill=(235, 235, 245), stroke=3)
    # progress bar + label
    d.rectangle((60, 120, W - 60, 132), fill=(255, 255, 255, 80))
    d.rectangle((60, 120, 60 + (W - 120) * (i + 1) / n, 132), fill=(255, 255, 255, 255))
    d.text((60, 150), "ORIGINAL COMMENTARY", font=font(34), fill=(255, 255, 255, 220))
    return img


# ----------------------------------------------------------------- voice
def tts(text: str, path: Path, engine: str) -> bool:
    if engine == "piper" and shutil.which("piper") and os.getenv("PIPER_MODEL"):
        p = subprocess.run(["piper", "--model", os.environ["PIPER_MODEL"], "--output_file", str(path)], input=text.encode(), capture_output=True)
        return p.returncode == 0
    if engine in ("gtts", "auto"):
        try:
            from gtts import gTTS
            gTTS(text, lang="en", tld="com").save(str(path))
            return True
        except Exception as e:
            print(f"  (gTTS unavailable: {type(e).__name__}) using silent track", file=sys.stderr)
    return False


def duration(path: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)], capture_output=True, text=True)
    return float(out.stdout.strip() or 0)


# ----------------------------------------------------------------- render
def make_short(topic: str, voice: str = "auto") -> Path:
    slug = re.sub(r"[^a-z0-9]+", "-", topic.lower()).strip("-")[:40]
    folder = OUT / f"{dt.date.today()}-{slug}"
    folder.mkdir(parents=True, exist_ok=True)
    print(f"→ topic: {topic}")
    script = write_script(topic)
    (folder / "script.json").write_text(json.dumps(script, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"→ script by {script.get('_generated_by')}: {script['title']}")

    lines = [{"text": script["hook"], "caption": script["title"]}] + script["beats"] + [{"text": script["cta"], "caption": "Follow for more"}]
    pal = PALETTES[sum(map(ord, slug)) % len(PALETTES)]
    parts = []
    for i, b in enumerate(lines):
        png, wav, mp4 = folder / f"f{i:02d}.png", folder / f"v{i:02d}.mp3", folder / f"p{i:02d}.mp4"
        render_frame(i, len(lines), b.get("caption", ""), b["text"], pal).save(png)
        has_voice = tts(b["text"], wav, voice)
        secs = max(2.2, duration(wav) + 0.25) if has_voice else max(2.5, len(b["text"].split()) / 2.6)
        audio = ["-i", str(wav)] if has_voice else ["-f", "lavfi", "-t", f"{secs:.2f}", "-i", "anullsrc=r=44100:cl=stereo"]
        zoom = f"zoompan=z='min(zoom+0.0009,1.08)':d={int(secs * 30)}:s={W}x{H}:fps=30"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-loop", "1", "-i", str(png), *audio, "-t", f"{secs:.2f}",
                        "-vf", zoom, "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-ar", "44100", "-ac", "2",
                        "-shortest", str(mp4)], check=True)
        parts.append(mp4)
    (folder / "list.txt").write_text("".join(f"file '{p.name}'\n" for p in parts))
    final = folder / "short.mp4"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", "list.txt", "-c", "copy", "short.mp4"], cwd=folder, check=True)
    for p in [*parts, *folder.glob("v*.mp3"), folder / "list.txt"]:
        p.unlink(missing_ok=True)
    (folder / "STATUS").write_text("awaiting-approval\n")
    print(f"✓ {final}  ({duration(final):.1f}s)\n  Watch it. If it's good: python shorts.py approve {folder}")
    return folder


# ----------------------------------------------------------------- upload
def approve(folder: Path, public: bool) -> None:
    script = json.loads((folder / "script.json").read_text(encoding="utf-8"))
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload

    scopes = ["https://www.googleapis.com/auth/youtube.upload"]
    tok = Path("token.json")
    creds = Credentials.from_authorized_user_file(str(tok), scopes) if tok.exists() else None
    if not creds or not creds.valid:
        creds = InstalledAppFlow.from_client_secrets_file(os.getenv("YOUTUBE_CLIENT_SECRETS", "client_secret.json"), scopes).run_local_server(port=0)
        tok.write_text(creds.to_json())
    yt = build("youtube", "v3", credentials=creds)
    body = {
        "snippet": {"title": script["title"][:100], "description": script.get("description", "") + "\n\n" + " ".join(script.get("hashtags", [])),
                    "tags": [h.lstrip("#") for h in script.get("hashtags", [])], "categoryId": "20"},
        "status": {"privacyStatus": "public" if public else "private", "selfDeclaredMadeForKids": False,
                   "containsSyntheticMedia": True},
    }
    res = yt.videos().insert(part="snippet,status", body=body, media_body=MediaFileUpload(str(folder / "short.mp4"), resumable=True)).execute()
    (folder / "STATUS").write_text(f"uploaded {res['id']} {'public' if public else 'private'}\n")
    print(f"✓ uploaded https://youtube.com/shorts/{res['id']} ({'public' if public else 'private'})")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    t = sp.add_parser("trends"); t.add_argument("--query", default="GTA 6")
    m = sp.add_parser("make"); m.add_argument("--topic"); m.add_argument("--query", default="GTA 6"); m.add_argument("--voice", default="auto", choices=["auto", "gtts", "piper", "none"])
    a = sp.add_parser("approve"); a.add_argument("folder"); a.add_argument("--public", action="store_true")
    args = ap.parse_args()
    if args.cmd == "trends":
        for x in get_trends(args.query)[:10]:
            print(f"[{x['source']:7}] {x['topic']}")
    elif args.cmd == "make":
        make_short(args.topic or get_trends(args.query)[0]["topic"], args.voice)
    else:
        approve(Path(args.folder), args.public)


if __name__ == "__main__":
    main()
