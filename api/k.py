# 瓊兆のAPI。/api/k
#   POST 1件数える ／ POST ?x=stripe Stripeからの注文のお知らせ（署名を確かめる） ／ POST ?x=admin 管理の操作（合言葉）
#   POST ?x=buy Stripeの支払い画面を作ってURLを返す（値段と在庫はこちらで決める）
#   GET 集計（合言葉） ／ GET ?x=orders 注文の一覧（合言葉） ／ GET ?x=shop お店に出すランキングとおすすめ（公開）
# 注文は「番号・商品・金額・状態・追跡番号・メモ」だけ。お客さまの名前や住所は保存せず、Stripeの画面で見る。
# 環境変数（ADMIN_KEY・STRIPE_*・KV_*）はVercelに入れてある。変えたら公開し直すと反映される。ADMIN_KEYは12文字以上。
# 保存するのは「期間ごとの回数」だけ。IPアドレス・名前・生年月日・診断結果は保存しない。
import os, json, time, hmac, hashlib, re, urllib.request, urllib.parse
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler

PATHS = set("/ /articles /articles/beginner-powerstone /articles/cleansing /articles/combination /articles/how-to-wear /articles/love-stones /articles/money-luck-stones /articles/nikkan-hinoe /articles/nikkan-hinoto /articles/nikkan-kanoe /articles/nikkan-kanoto /articles/nikkan-kinoe /articles/nikkan-kinoto /articles/nikkan-mizunoe /articles/nikkan-mizunoto /articles/nikkan-tsuchinoe /articles/nikkan-tsuchinoto /articles/powerstone-meaning-list /articles/protection-stones /articles/shichusuimei-stones /articles/work-stones /privacy /shop /shop/amazonite /shop/amber /shop/amethyst /shop/ametrine /shop/aquamarine /shop/aventurine /shop/blackspinel /shop/bloodstone /shop/bluelace /shop/carnelian /shop/charoite /shop/chrysoprase /shop/citrine /shop/crystal /shop/fluorite /shop/garden /shop/garnet /shop/hematite /shop/howlite /shop/iolite /shop/jade /shop/jasper /shop/kyanite /shop/labradorite /shop/lapis /shop/larimar /shop/malachite /shop/moonstone /shop/morganite /shop/mossagate /shop/nephrite /shop/obsidian /shop/onyx /shop/pearl /shop/peridot /shop/pinktourmaline /shop/prehnite /shop/pyrite /shop/rhodochrosite /shop/rhodonite /shop/rosequartz /shop/rutile /shop/sardonyx /shop/smoky /shop/sodalite /shop/sugilite /shop/sunstone /shop/tibetan /shop/tigereye /shop/turquoise /thanks".split())  # ← build_pages.py が書きかえる
GOODS = {"jade": 38000, "aventurine": 27000, "sunstone": 32000, "garnet": 33000, "jasper": 27000, "citrine": 33000, "hematite": 27000, "crystal": 30000, "lapis": 35000, "sodalite": 28000, "amethyst": 29000, "rosequartz": 27000, "carnelian": 27000, "sardonyx": 27000, "morganite": 36000, "pinktourmaline": 35000, "rhodochrosite": 35000, "rhodonite": 28000, "charoite": 34000, "sugilite": 39000, "ametrine": 34000, "bluelace": 27000, "aquamarine": 35000, "larimar": 39000, "amazonite": 28000, "turquoise": 33000, "chrysoprase": 33000, "mossagate": 26000, "prehnite": 28000, "peridot": 35000, "malachite": 31000, "bloodstone": 27000, "nephrite": 33000, "fluorite": 27000, "tigereye": 28000, "smoky": 27000, "amber": 33000, "moonstone": 30000, "howlite": 26000, "pearl": 36000, "rutile": 36000, "pyrite": 28000, "garden": 31000, "onyx": 26000, "tibetan": 28000, "obsidian": 26000, "blackspinel": 32000, "labradorite": 30000, "iolite": 33000, "kyanite": 34000}  # ← build_pages.py が書きかえる
NAMES = {"jade": "翡翠", "aventurine": "アベンチュリン", "sunstone": "サンストーン", "garnet": "ガーネット", "jasper": "ジャスパー", "citrine": "シトリン", "hematite": "ヘマタイト", "crystal": "水晶", "lapis": "ラピスラズリ", "sodalite": "ソーダライト", "amethyst": "アメジスト", "rosequartz": "ローズクォーツ", "carnelian": "カーネリアン", "sardonyx": "サードオニキス", "morganite": "モルガナイト", "pinktourmaline": "ピンクトルマリン", "rhodochrosite": "ロードクロサイト", "rhodonite": "ロードナイト", "charoite": "チャロアイト", "sugilite": "スギライト", "ametrine": "アメトリン", "bluelace": "ブルーレースアゲート", "aquamarine": "アクアマリン", "larimar": "ラリマー", "amazonite": "アマゾナイト", "turquoise": "ターコイズ", "chrysoprase": "クリソプレーズ", "mossagate": "モスアゲート", "prehnite": "プレナイト", "peridot": "ペリドット", "malachite": "マラカイト", "bloodstone": "ブラッドストーン", "nephrite": "ネフライト", "fluorite": "フローライト", "tigereye": "タイガーアイ", "smoky": "スモーキークォーツ", "amber": "アンバー", "moonstone": "ムーンストーン", "howlite": "ハウライト", "pearl": "パール", "rutile": "ルチルクォーツ", "pyrite": "パイライト", "garden": "ガーデンクォーツ", "onyx": "オニキス", "tibetan": "天眼石", "obsidian": "オブシディアン", "blackspinel": "ブラックスピネル", "labradorite": "ラブラドライト", "iolite": "アイオライト", "kyanite": "カイヤナイト"}  # ← build_pages.py が書きかえる
SITE = "https://powerstone-six.vercel.app"
SIZES = [14, 15, 16, 17, 18, 19, 20]  # 手首のサイズ（cm）
STATES = {"wait", "new", "prep", "sent", "cancel"}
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


def shop_state():
    """売れる状態か。本番の鍵のときは、特定商取引法のページ（/tokushoho）がないと売れない"""
    key = os.environ.get("STRIPE_SECRET_KEY", "")
    op, st = redis([["GET", "shop:open"], ["HGETALL", "stock"]])
    st = st if isinstance(st, dict) else dict(zip((st or [])[::2], (st or [])[1::2]))
    c = {"key": bool(re.match(r"(sk|rk)_(test|live)_", key)), "hook": bool(os.environ.get("STRIPE_WEBHOOK_SECRET")), "law": "/tokushoho" in PATHS, "on": op == "1", "test": "_test_" in key[:9]}
    c["stock"] = {a: int(b) for a, b in st.items() if a in GOODS}
    c["open"] = c["key"] and c["hook"] and c["on"] and (c["test"] or c["law"])
    return c


def stock(slug, n):
    if slug in GOODS:
        return redis([["HINCRBY", "stock", slug, n]])[0]


def make_checkout(slug):
    f = {"mode": "payment", "locale": "ja", "client_reference_id": slug, "metadata[slug]": slug,
         "line_items[0][quantity]": 1, "line_items[0][price_data][currency]": "jpy", "line_items[0][price_data][unit_amount]": GOODS[slug],
         "line_items[0][price_data][product_data][name]": NAMES[slug] + "のブレスレット",
         "shipping_address_collection[allowed_countries][0]": "JP", "phone_number_collection[enabled]": "true",
         "custom_fields[0][key]": "size", "custom_fields[0][label][type]": "custom", "custom_fields[0][label][custom]": "手首のサイズ", "custom_fields[0][type]": "dropdown",
         "success_url": SITE + "/thanks?sid={CHECKOUT_SESSION_ID}", "cancel_url": SITE + "/shop/" + slug, "expires_at": int(time.time()) + 3600}
    for i, (a, b) in enumerate([("%dcm" % n, "cm%d" % n) for n in SIZES] + [("わからない", "unknown")]):
        f["custom_fields[0][dropdown][options][%d][label]" % i] = a
        f["custom_fields[0][dropdown][options][%d][value]" % i] = b
    q = urllib.request.Request(os.environ.get("STRIPE_API_BASE", "https://api.stripe.com") + "/v1/checkout/sessions", urllib.parse.urlencode(f).encode(),
                               {"Authorization": "Bearer " + os.environ["STRIPE_SECRET_KEY"], "Content-Type": "application/x-www-form-urlencoded"})
    with urllib.request.urlopen(q, timeout=8) as r:
        return json.load(r)["url"]


def size_memo(c):
    for x in c.get("custom_fields") or []:
        if x.get("key") == "size":
            v = str((x.get("dropdown") or {}).get("value") or "")
            return "手首 " + v[2:] + "cm" if re.fullmatch(r"cm\d\d", v) else "手首のサイズは「わからない」" if v else ""
    return ""


def orders():
    r = redis([["HGETALL", "orders"]])[0] or []
    v = r.values() if isinstance(r, dict) else r[1::2]
    return sorted((json.loads(x) for x in v), key=lambda o: -o["at"])


def rank(now):
    """お店に出すランキング。売れた数が少ないうちは「見られた数」、それも足りなければ出さない"""
    since, c = time.time() - 90 * 86400, {}
    for o in orders():
        if o["st"] in ("new", "prep", "sent") and not o.get("test") and o["at"] >= since and o["slug"] in GOODS:
            c[o["slug"]] = c.get(o["slug"], 0) + 1
    if len(c) >= 3 and sum(c.values()) >= 5:
        return {"kind": "sold", "top": sorted(c, key=lambda s: (-c[s], s))[:5]}
    v, mon = {}, buckets(now)["m"][-2:]
    for r in redis([["HGETALL", "m:" + m] for m in mon]):
        for f, n in (r.items() if isinstance(r, dict) else zip((r or [])[::2], (r or [])[1::2])):
            if f.startswith("pv|/shop/") and f[9:] in GOODS:
                v[f[9:]] = v.get(f[9:], 0) + int(n)
    if sum(v.values()) >= 100 and len(v) >= 5:
        return {"kind": "viewed", "top": sorted(v, key=lambda s: (-v[s], s))[:5]}
    return {"kind": "", "top": []}


def signed(raw, head, secret):
    t, sig = "", []
    for x in head.split(","):
        a, _, b = x.strip().partition("=")
        if a == "t":
            t = b
        elif a == "v1":
            sig.append(b)
    if not t.isdigit() or abs(time.time() - int(t)) > 300:
        return False
    good = hmac.new(secret.encode(), t.encode() + b"." + raw, hashlib.sha256).hexdigest().encode()
    return any(hmac.compare_digest(good, x.encode("utf-8", "replace")) for x in sig)


class handler(BaseHTTPRequestHandler):
    def _out(s, code, obj=None, cache="no-store"):
        b = b"" if obj is None else json.dumps(obj, ensure_ascii=False).encode()
        s.send_response(code)
        s.send_header("Content-Type", "application/json; charset=utf-8")
        s.send_header("Cache-Control", cache)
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
        x = s._x()
        if not 0 < n <= {"stripe": 300000, "admin": 4000}.get(x, 1000):
            return s._out(400)
        raw = s.rfile.read(n)
        if x == "stripe":
            return s._stripe(raw)
        if x == "admin":
            return s._admin(raw)
        if x == "buy":
            return s._buy(raw)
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

    def _x(s):
        return (urllib.parse.parse_qs(urllib.parse.urlsplit(s.path).query).get("x") or [""])[0]

    def _auth(s):
        """合言葉が合えば True。合わなければ返事まで済ませて False"""
        key = os.environ.get("ADMIN_KEY", "")
        if len(key) < 12:
            s._out(503, {"need": "key"})
            return False
        who = "fail:" + hmac.new(key.encode(), s._ip().encode(), hashlib.sha256).hexdigest()[:20]
        if int(redis([["GET", who]])[0] or 0) >= 10:
            s._out(429, {"error": "まちがいが続いたので、15分ほどお待ちください。"})
            return False
        a = (s.headers.get("Authorization") or "")[7:]
        if not hmac.compare_digest(a.encode("utf-8", "replace"), hashlib.sha256(key.encode()).hexdigest().encode()):
            redis([["INCR", who], ["EXPIRE", who, 900]])
            s._out(401, {"error": "合言葉がちがいます。"})
            return False
        return True

    def _buy(s, raw):
        o = urllib.parse.urlsplit(s.headers.get("Origin") or "").netloc
        if not o or o != s.headers.get("Host"):
            return s._out(403, {"error": "このページからは購入できません。"})
        try:
            slug = json.loads(raw).get("slug")
            if slug not in GOODS:
                return s._out(400, {"error": "商品が見つかりません。"})
            who = "buy:" + hashlib.sha256((os.environ.get("STRIPE_SECRET_KEY", "") + s._ip()).encode()).hexdigest()[:20]
            n = redis([["INCR", who], ["EXPIRE", who, 600]])[0]
            if int(n) > 10:
                return s._out(429, {"error": "続けて押されたため、少しお休みしています。10分ほどお待ちください。"})
            c = shop_state()
            if not c["open"]:
                return s._out(409, {"error": "ただいま販売の準備中です。"})
            if c["stock"].get(slug, 0) < 1:
                return s._out(409, {"error": "申し訳ありません。この石は売り切れました。"})
            s._out(200, {"url": make_checkout(slug)})
        except (ValueError, AttributeError, TypeError):
            s._out(400, {"error": "送った内容が正しくありません。"})
        except Exception:
            s._out(502, {"error": "お支払いの画面を開けませんでした。少し待ってから、もう一度お試しください。"})

    def _stripe(s, raw):
        sec = os.environ.get("STRIPE_WEBHOOK_SECRET", "")
        if not sec:
            return s._out(503, {"need": "stripe"})
        if not signed(raw, s.headers.get("Stripe-Signature") or "", sec):
            return s._out(400, {"error": "signature"})
        try:
            e = json.loads(raw)
            kind, c = e["type"], e["data"]["object"]
            if not kind.startswith("checkout.session."):
                return s._out(200, {"ok": True})
            oid = c["id"]
            old = redis([["HGET", "orders", oid]])[0]
            paid = c.get("payment_status") == "paid" or kind == "checkout.session.async_payment_succeeded"
            now = int(time.time())
            if kind in ("checkout.session.completed", "checkout.session.async_payment_succeeded"):
                if old:
                    o = json.loads(old)
                    if o["st"] == "wait" and paid:
                        o["st"] = "new"
                        o["log"].append(["new", now])
                        redis([["HSET", "orders", oid, json.dumps(o, ensure_ascii=False)]])
                else:
                    slug = c.get("client_reference_id") or ""
                    slug = slug if slug in GOODS else ""
                    yen = int(c.get("amount_total") or 0)
                    st = "new" if paid else "wait"
                    warn = "商品がわかりません。Stripeで確かめてください。" if not slug else "金額が商品の価格より少ないです。" if yen < GOODS[slug] or c.get("currency") != "jpy" else ""
                    o = {"id": oid, "slug": slug, "yen": yen, "at": int(c.get("created") or now), "st": st, "log": [[st, now]], "src": "stripe",
                         "pi": str(c.get("payment_intent") or ""), "test": not e.get("livemode"), "warn": warn, "track": "", "memo": size_memo(c)}
                    left = None
                    if redis([["HSETNX", "orders", oid, json.dumps(o, ensure_ascii=False)]])[0] and not o["test"]:
                        left = stock(slug, -1)
                    if left is not None and int(left) < 0:
                        o["warn"] = (o["warn"] + " 在庫より多く売れました。用意できないときは、Stripeで返金してください。").strip()
                        redis([["HSET", "orders", oid, json.dumps(o, ensure_ascii=False)]])
            elif kind in ("checkout.session.async_payment_failed", "checkout.session.expired") and old:
                o = json.loads(old)
                if o["st"] == "wait":
                    o["st"] = "cancel"
                    o["log"].append(["cancel", now])
                    redis([["HSET", "orders", oid, json.dumps(o, ensure_ascii=False)]])
                    if not o["test"]:
                        stock(o["slug"], 1)
        except (KeyError, TypeError, ValueError, AttributeError):
            return s._out(400, {"error": "format"})
        except Exception:
            return s._out(500, {"error": "store"})  # Stripeが後でもう一度送ってくれる
        s._out(200, {"ok": True})

    def _admin(s, raw):
        try:
            if not s._auth():
                return
            b = json.loads(raw)
            do, now = b.get("do"), int(time.time())
            if do == "add":
                slug, yen = b.get("slug"), b.get("yen")
                if slug not in GOODS or type(yen) is not int or not 0 < yen < 10000000:
                    return s._out(400, {"error": "商品と金額を確かめてください。"})
                oid = "m_" + os.urandom(6).hex()
                o = {"id": oid, "slug": slug, "yen": yen, "at": now, "st": "new", "log": [["new", now]], "src": "manual", "pi": "", "test": False, "warn": "", "track": "", "memo": str(b.get("memo") or "")[:200]}
                redis([["HSET", "orders", oid, json.dumps(o, ensure_ascii=False)]])
                if b.get("dec") is True:
                    stock(slug, -1)
            elif do == "stock":
                v = b.get("v")
                if not isinstance(v, dict) or not v or any(a not in GOODS or type(n) is not int or not 0 <= n <= 999 for a, n in v.items()):
                    return s._out(400, {"error": "在庫の数は0〜999で入れてください。"})
                redis([["HSET", "stock", a, str(n)] for a, n in v.items()])
            elif do == "open":
                c = shop_state()
                if b.get("v") is True and not (c["key"] and c["hook"] and (c["test"] or c["law"])):
                    return s._out(400, {"error": "準備が終わっていない項目があります。"})
                redis([["SET", "shop:open", "1" if b.get("v") is True else "0"]])
            elif do == "set":
                old = redis([["HGET", "orders", str(b.get("id"))]])[0]
                if not old:
                    return s._out(404, {"error": "その注文が見つかりません。"})
                o = json.loads(old)
                if b.get("st") in STATES and b["st"] != o["st"]:
                    if "cancel" in (b["st"], o["st"]) and not o.get("test"):
                        stock(o["slug"], 1 if b["st"] == "cancel" else -1)
                    o["st"] = b["st"]
                    o["log"] = (o["log"] + [[b["st"], now]])[-20:]
                for f, n in (("track", 60), ("memo", 200)):
                    if isinstance(b.get(f), str):
                        o[f] = b[f].strip()[:n]
                redis([["HSET", "orders", o["id"], json.dumps(o, ensure_ascii=False)]])
            elif do == "pick":
                m, v = b.get("m"), b.get("v")
                if not isinstance(m, str) or not re.fullmatch(r"\d{4}-\d\d-\d\d", m) or not isinstance(v, list) or len(v) > 3:
                    return s._out(400, {"error": "おすすめの形が正しくありません。"})
                v = [[x[0], str(x[1]).strip()[:80]] for x in v if isinstance(x, list) and len(x) == 2 and x[0] in GOODS]
                redis([["HSET", "picks", m, json.dumps(v, ensure_ascii=False)] if v else ["HDEL", "picks", m]])
            else:
                return s._out(400, {"error": "できない操作です。"})
            s._out(200, {"ok": True})
        except LookupError:
            s._out(503, {"need": "store"})
        except (ValueError, TypeError, AttributeError):
            s._out(400, {"error": "送った内容が正しくありません。"})
        except Exception:
            s._out(502, {"error": "保存できませんでした。少し待ってから、もう一度お試しください。"})

    def do_GET(s):
        x, now = s._x(), datetime.now(JST)
        try:
            if x == "shop":
                p = redis([["HGETALL", "picks"]])[0] or []
                p = p if isinstance(p, dict) else dict(zip(p[::2], p[1::2]))
                c = shop_state()
                sale = {"open": c["open"], "test": c["test"], "in": sorted(a for a, n in c["stock"].items() if n > 0) if c["open"] else []}
                return s._out(200, {"sale": sale, "rank": rank(now), "picks": {a: json.loads(b) for a, b in p.items()}}, "public, max-age=0, s-maxage=60")
            if not s._auth():
                return
            demo = os.environ.get("KEICHO_DEMO") == "1"
            if x == "orders":
                return s._out(200, {"orders": orders(), "shop": shop_state(), "rank": rank(now), "stripe": bool(os.environ.get("STRIPE_WEBHOOK_SECRET")), "demo": demo})
            bk = buckets(now)
            ks = [(u, x) for u in "dwm" for x in bk[u]]
            res = redis([["HGETALL", u + ":" + x] for u, x in ks])
        except LookupError:
            if x == "shop":
                return s._out(200, {"rank": {"kind": "", "top": []}, "picks": {}})
            return s._out(503, {"need": "store"})
        except Exception:
            return s._out(502, {"error": "保存場所につながりませんでした。少し待ってから、もう一度お試しください。"})
        data = {"d": {}, "w": {}, "m": {}}
        for (u, x), r in zip(ks, res):
            it = r.items() if isinstance(r, dict) else zip((r or [])[::2], (r or [])[1::2])
            data[u][x] = {f: int(v) for f, v in it}
        s._out(200, {"now": now.strftime("%Y-%m-%d %H:%M"), "buckets": bk, "data": data, "demo": demo})

    def log_message(s, *a):
        pass
