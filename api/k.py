# 瓊兆の計測API。POST＝1件数える／GET＝管理ページ用の集計（合言葉が必要）
# 保存するのは「期間ごとの回数」だけ。IPアドレス・名前・生年月日・診断結果は保存しない。
import os, json, time, hmac, hashlib, re, urllib.request, urllib.parse
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler

PATHS = set("/ /articles /articles/beginner-powerstone /articles/cleansing /articles/combination /articles/how-to-wear /articles/love-stones /articles/money-luck-stones /articles/nikkan-hinoe /articles/nikkan-hinoto /articles/nikkan-kanoe /articles/nikkan-kanoto /articles/nikkan-kinoe /articles/nikkan-kinoto /articles/nikkan-mizunoe /articles/nikkan-mizunoto /articles/nikkan-tsuchinoe /articles/nikkan-tsuchinoto /articles/powerstone-meaning-list /articles/protection-stones /articles/shichusuimei-stones /articles/work-stones /privacy /shop /shop/amazonite /shop/amber /shop/amethyst /shop/ametrine /shop/aquamarine /shop/aventurine /shop/blackspinel /shop/bloodstone /shop/bluelace /shop/carnelian /shop/charoite /shop/chrysoprase /shop/citrine /shop/crystal /shop/fluorite /shop/garden /shop/garnet /shop/hematite /shop/howlite /shop/iolite /shop/jade /shop/jasper /shop/kyanite /shop/labradorite /shop/lapis /shop/larimar /shop/malachite /shop/moonstone /shop/morganite /shop/mossagate /shop/nephrite /shop/obsidian /shop/onyx /shop/pearl /shop/peridot /shop/pinktourmaline /shop/prehnite /shop/pyrite /shop/rhodochrosite /shop/rhodonite /shop/rosequartz /shop/rutile /shop/sardonyx /shop/smoky /shop/sodalite /shop/sugilite /shop/sunstone /shop/tibetan /shop/tigereye /shop/turquoise /thanks".split())  # ← build_pages.py が書きかえる
EVENTS = {"pv", "visit", "read", "shindan", "to_shop", "to_article", "soudan_click", "soudan_send", "begin_checkout", "purchase"}
SOURCES = [("Google検索", r"(^|\.)google\."), ("Yahoo!検索", r"(^|\.)search\.yahoo\."), ("Bing検索", r"(^|\.)bing\.com$"),
           ("YouTube", r"(^|\.)(youtube\.com|youtu\.be)$"), ("Instagram", r"(^|\.)instagram\.com$"), ("TikTok", r"(^|\.)tiktok\.com$"),
           ("X", r"(^|\.)(t\.co|x\.com|twitter\.com)$"), ("note", r"(^|\.)note\.com$"),
           ("AI検索", r"(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|copilot\.microsoft\.com|gemini\.google\.com)$")]
BOT = re.compile(r"bot|crawl|spider|slurp|headless|preview|lighthouse|facebookexternalhit|curl|python|wget|monitor", re.I)
JST = timezone(timedelta(hours=9))
HITS = {}  # 連打よけ（このサーバーの中だけで覚える。保存しない）


def redis(cmds):
    u = os.environ.get("KV_REST_API_URL") or os.environ.get("UPSTASH_REDIS_REST_URL")
    t = os.environ.get("KV_REST_API_TOKEN") or os.environ.get("UPSTASH_REDIS_REST_TOKEN")
    if not u or not t:
        raise LookupError("store")
    q = urllib.request.Request(u.rstrip("/") + "/pipeline", json.dumps(cmds).encode(),
                               {"Authorization": "Bearer " + t, "Content-Type": "application/json"})
    with urllib.request.urlopen(q, timeout=5) as r:
        out = json.load(r)
    for x in out:
        if "error" in x:
            raise RuntimeError("store error")
    return [x.get("result") for x in out]


def keys(d):
    return "d:" + d.strftime("%Y-%m-%d"), "w:" + (d - timedelta(days=d.weekday())).strftime("%Y-%m-%d"), "m:" + d.strftime("%Y-%m")


def buckets(now):
    """古い順：日30・週12（月曜はじまり）・月12"""
    day = [(now - timedelta(days=i)).strftime("%Y-%m-%d") for i in range(29, -1, -1)]
    mon = now - timedelta(days=now.weekday())
    week = [(mon - timedelta(days=7 * i)).strftime("%Y-%m-%d") for i in range(11, -1, -1)]
    n = now.year * 12 + now.month - 1
    month = ["%d-%02d" % ((n - i) // 12, (n - i) % 12 + 1) for i in range(11, -1, -1)]
    return {"d": day, "w": week, "m": month}


def source(ref):
    try:
        h = (urllib.parse.urlsplit(ref).hostname or "").lower()
    except ValueError:
        h = ""
    if not h:
        return "直接・不明"
    for n, p in reversed(SOURCES):
        if re.search(p, h):
            return n
    return "その他のサイト"


class handler(BaseHTTPRequestHandler):
    def _out(s, code, obj=None):
        b = b"" if obj is None else json.dumps(obj, ensure_ascii=False).encode()
        s.send_response(code)
        s.send_header("Content-Type", "application/json; charset=utf-8")
        s.send_header("Cache-Control", "no-store")
        s.send_header("X-Robots-Tag", "noindex")
        s.send_header("X-Content-Type-Options", "nosniff")
        s.send_header("Content-Length", str(len(b)))
        s.end_headers()
        s.wfile.write(b)

    def _ip(s):
        return (s.headers.get("x-real-ip") or s.headers.get("x-forwarded-for") or "-").split(",")[0].strip()

    def do_POST(s):
        try:
            n = int(s.headers.get("Content-Length") or 0)
        except ValueError:
            n = -1
        if not 0 < n <= 1000:
            return s._out(400)
        raw = s.rfile.read(n)
        o = urllib.parse.urlsplit(s.headers.get("Origin") or "").netloc
        if not o or o != s.headers.get("Host") or BOT.search(s.headers.get("User-Agent") or "bot"):
            return s._out(204)
        try:
            b = json.loads(raw)
            p, e, r = b.get("p"), b.get("e"), b.get("r", "")
        except (ValueError, AttributeError):
            return s._out(400)
        if not isinstance(p, str) or not isinstance(e, str) or not isinstance(r, str) or p not in PATHS or e not in EVENTS:
            return s._out(204)
        t = int(time.time() // 60)
        if len(HITS) > 5000:
            HITS.clear()
        k = (s._ip(), t)
        HITS[k] = HITS.get(k, 0) + 1
        if HITS[k] > 60:
            return s._out(204)
        cmds = []
        for i, key in enumerate(keys(datetime.now(JST))):
            cmds.append(["HINCRBY", key, e + "|" + p, 1])
            if e == "visit":
                cmds.append(["HINCRBY", key, "src|" + source(r), 1])
            if i < 2 and e == "pv":  # 日は400日、週は800日で自動的に消える
                cmds.append(["EXPIRE", key, 86400 * (400, 800)[i]])
        try:
            redis(cmds)
        except Exception:
            pass
        s._out(204)

    def do_GET(s):
        key = os.environ.get("ADMIN_KEY", "")
        if len(key) < 12:
            return s._out(503, {"need": "key"})
        who = "fail:" + hmac.new(key.encode(), s._ip().encode(), hashlib.sha256).hexdigest()[:20]
        try:
            if int(redis([["GET", who]])[0] or 0) >= 10:
                return s._out(429, {"error": "まちがいが続いたので、15分ほどお待ちください。"})
            a = (s.headers.get("Authorization") or "")[7:]
            if not hmac.compare_digest(a.encode("utf-8", "replace"), hashlib.sha256(key.encode()).hexdigest().encode()):
                redis([["INCR", who], ["EXPIRE", who, 900]])
                return s._out(401, {"error": "合言葉がちがいます。"})
            now = datetime.now(JST)
            bk = buckets(now)
            ks = [(u, x) for u in "dwm" for x in bk[u]]
            res = redis([["HGETALL", u + ":" + x] for u, x in ks])
        except LookupError:
            return s._out(503, {"need": "store"})
        except Exception:
            return s._out(502, {"error": "保存場所につながりませんでした。少し待ってから、もう一度お試しください。"})
        data = {"d": {}, "w": {}, "m": {}}
        for (u, x), r in zip(ks, res):
            it = r.items() if isinstance(r, dict) else zip((r or [])[::2], (r or [])[1::2])
            data[u][x] = {f: int(v) for f, v in it}
        s._out(200, {"now": now.strftime("%Y-%m-%d %H:%M"), "buckets": bk, "data": data, "demo": os.environ.get("KEICHO_DEMO") == "1"})

    def log_message(s, *a):
        pass
