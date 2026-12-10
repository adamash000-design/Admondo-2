import math, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

FONT = "/tmp/claude-0/s/908169559766/scratchpad/fonts/Rubik.ttf"
S = 2            # supersample
W = 512 * S
N = 40           # frames
FPS = 20
QUALITY = int(__import__("os").environ.get("Q", "50"))

def font(size, weight=b"Black"):
    f = ImageFont.truetype(FONT, size * S, layout_engine=ImageFont.Layout.RAQM)
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f

def ease_out_back(t):
    c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def P(*v):
    return tuple(int(x * S) for x in v)

def rr(d, box, r, **kw):
    d.rounded_rectangle([int(b * S) for b in box], radius=int(r * S), **kw)

def text_c(d, cx, cy, s, f, fill, stroke=0, stroke_fill=None, rtl=True):
    kw = dict(direction="rtl", language="he") if rtl else {}
    d.text((cx * S, cy * S), s, font=f, fill=fill, anchor="mm",
           stroke_width=int(stroke * S), stroke_fill=stroke_fill, **kw)

def ticks(d, x, y, color, sc=1.0):
    w = int(4 * S * sc)
    for dx in (0, 9):
        pts = [((x + dx) * S, (y + 0) * S), ((x + dx + 5 * sc) * S, (y + 6 * sc) * S),
               ((x + dx + 15 * sc) * S, (y - 7 * sc) * S)]
        d.line(pts, fill=color, width=w, joint="curve")

def phone_layer(i):
    """Phone with chat, drawn on its own layer so it can be rotated."""
    L = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    # body
    rr(d, (126, 40, 386, 400), 38, fill=(25, 25, 30))
    rr(d, (138, 52, 374, 388), 28, fill=(236, 229, 221))   # whatsapp wallpaper
    # header bar
    rr(d, (138, 52, 374, 104), 28, fill=(0, 128, 105))
    d.rectangle(P(138, 80, 374, 104), fill=(0, 128, 105))
    d.ellipse(P(330, 62, 362, 94), fill=(200, 200, 205))
    d.ellipse(P(339, 67, 353, 81), fill=(150, 150, 158))
    d.pieslice(P(334, 80, 358, 104), 180, 360, fill=(150, 150, 158))
    text_c(d, 280, 72, "המלך/ה", font(15, b"Bold"), (255, 255, 255))
    online = "מקליד/ה..." if 14 <= i < 26 else "מחובר/ת"
    text_c(d, 280, 90, online, font(10, b"Medium"), (210, 240, 230))

    # outgoing bubble (green, left side in RTL chat = sender is right... keep WA look: mine on right)
    rr(d, (190, 120, 364, 196), 14, fill=(220, 248, 198))
    text_c(d, 285, 146, "היי מה קורה?", font(16, b"Bold"), (30, 30, 30))
    # second bubble
    rr(d, (232, 204, 364, 252), 14, fill=(220, 248, 198))
    text_c(d, 305, 228, "נו??", font(20, b"Black"), (30, 30, 30))

    seen = i >= 8
    col = (52, 183, 241) if seen else (150, 150, 150)
    pop = 1.0
    if 8 <= i < 14:
        pop = 1 + 0.6 * math.sin((i - 8) / 6 * math.pi)
    ticks(d, 326, 182, col, 1.0)
    ticks(d, 324, 238, col, 1.0 * pop)

    # typing bubble (incoming) — appears then disappears (ghosting)
    if 14 <= i < 26:
        rr(d, (206, 272, 284, 312), 18, fill=(255, 255, 255))
        for k in range(3):
            ph = (i * 0.9 + k * 0.9)
            dy = -4 * max(0, math.sin(ph))
            g = 120 + int(60 * max(0, math.sin(ph)))
            d.ellipse(P(225 + k * 20 - 6, 292 + dy - 6, 225 + k * 20 + 6, 292 + dy + 6),
                      fill=(g, g, g))
    # input bar
    rr(d, (148, 346, 330, 378), 16, fill=(255, 255, 255))
    d.ellipse(P(334, 346, 366, 378), fill=(0, 128, 105))
    return L

def face(d, cx, cy, r, mood, i):
    """mood: 0 hopeful, 1 shocked (seen), 2 furious"""
    if mood == 2:
        top, bot = (255, 90, 60), (220, 20, 30)
    else:
        top, bot = (255, 214, 64), (250, 160, 20)
    # gradient-ish fill: two circles
    d.ellipse(P(cx - r, cy - r, cx + r, cy + r), fill=bot, outline=(40, 20, 10), width=4 * S)
    d.ellipse(P(cx - r * 0.85, cy - r * 0.92, cx + r * 0.85, cy + r * 0.6), fill=top)
    ink = (45, 25, 15)
    ex = r * 0.36; ey = cy - r * 0.12
    if mood == 0:
        for sx in (-1, 1):
            d.ellipse(P(cx + sx * ex - 9, ey - 13, cx + sx * ex + 9, ey + 13), fill=ink)
            d.ellipse(P(cx + sx * ex - 3, ey - 9, cx + sx * ex + 3, ey - 3), fill=(255, 255, 255))
        d.arc(P(cx - 26, cy + 4, cx + 26, cy + 40), 20, 160, fill=ink, width=5 * S)
    elif mood == 1:
        for sx in (-1, 1):
            d.ellipse(P(cx + sx * ex - 17, ey - 19, cx + sx * ex + 17, ey + 19), fill=(255, 255, 255), outline=ink, width=3 * S)
            d.ellipse(P(cx + sx * ex - 6, ey - 4, cx + sx * ex + 6, ey + 8), fill=ink)
        d.ellipse(P(cx - 13, cy + 22, cx + 13, cy + 50), fill=ink)
    else:
        for sx in (-1, 1):
            # angry brows
            d.line([P(cx + sx * (ex + 22), ey - 26), P(cx + sx * (ex - 14), ey - 10)], fill=ink, width=7 * S)
            d.ellipse(P(cx + sx * ex - 8, ey - 4, cx + sx * ex + 8, ey + 12), fill=ink)
        # yelling mouth
        d.chord(P(cx - 30, cy + 10, cx + 30, cy + 62), 180, 360, fill=ink)
        d.rectangle(P(cx - 30, cy + 34, cx + 30, cy + 37), fill=ink)
        d.chord(P(cx - 24, cy + 14, cx + 24, cy + 40), 200, 340, fill=(255, 255, 255))
        # steam puffs
        for sx in (-1, 1):
            t = (i % 6) / 6
            px = cx + sx * (r + 8 + 14 * t); py = cy - r * 0.6 - 18 * t
            rad = 10 + 8 * t
            d.ellipse(P(px - rad, py - rad, px + rad, py + rad), fill=(255, 255, 255, int(230 * (1 - t))))

def frame(i):
    img = Image.new("RGBA", (W, W), (0, 0, 0, 0))

    # phone wobble; shakes hard when furious
    ang = 6 * math.sin(i / N * 2 * math.pi)
    ox = oy = 0
    if i >= 26:
        ang += 4 * math.sin(i * 2.7)
        ox = 5 * math.sin(i * 3.3)
    ph = phone_layer(i).rotate(ang, resample=Image.BICUBIC, center=(256 * S, 220 * S))
    img.alpha_composite(ph, (int(ox * S), int(oy * S)))

    d = ImageDraw.Draw(img)

    # "SEEN!" burst when the ticks turn blue
    if 8 <= i < 20:
        t = clamp((i - 8) / 5)
        sc = ease_out_back(t)
        burst = Image.new("RGBA", (W, W), (0, 0, 0, 0))
        bd = ImageDraw.Draw(burst)
        cx, cy = 400, 86
        pts = []
        for k in range(24):
            rad = (62 if k % 2 == 0 else 42) * sc
            a = k / 24 * 2 * math.pi + i * 0.05
            pts.append(((cx + rad * math.cos(a)) * S, (cy + rad * math.sin(a)) * S))
        bd.polygon(pts, fill=(52, 183, 241), outline=(255, 255, 255), width=4 * S)
        f = ImageFont.truetype(FONT, max(1, int(26 * sc)) * S)
        try: f.set_variation_by_name(b"Black")
        except Exception: pass
        bd.text((cx * S, cy * S), "SEEN", font=f, fill=(255, 255, 255), anchor="mm",
                stroke_width=2 * S, stroke_fill=(20, 90, 140))
        burst = burst.rotate(-12, resample=Image.BICUBIC, center=(cx * S, cy * S))
        img.alpha_composite(burst)

    # face, bottom-left, overlapping phone
    mood = 0 if i < 8 else (1 if i < 26 else 2)
    fx, fy = 118, 300
    if mood == 2:
        fx += 4 * math.sin(i * 4.1); fy += 3 * math.cos(i * 5.3)
    bounce = 0
    if mood == 1 and i < 14:
        bounce = -14 * math.sin((i - 8) / 6 * math.pi)
    face(d, fx, fy + bounce, 70, mood, i)

    # caption
    t_in = 1.0
    pulse = 1 + (0.06 * math.sin(i * 1.6) if i >= 26 else 0.02 * math.sin(i / N * 4 * math.pi))
    f1 = font(int(46 * pulse))
    f2 = font(int(44 * pulse))
    line1_col = (255, 255, 255)
    line2_col = (255, 225, 0) if i < 26 else (255, 60, 50)
    jx = 3 * math.sin(i * 5) if i >= 26 else 0
    text_c(d, 256, 418, "אם יש סין", f1, line1_col, stroke=7, stroke_fill=(20, 20, 30))
    text_c(d, 256 + jx, 470, "אז למה לא עונה?!", f2, line2_col, stroke=7, stroke_fill=(20, 20, 30))

    img = img.resize((512, 512), Image.LANCZOS)

    # white sticker outline
    a = img.getchannel("A").point(lambda v: 255 if v > 20 else 0)
    outline = a.filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(1)).point(lambda v: 255 if v > 100 else int(v * 2.5))
    base = Image.new("RGBA", (512, 512), (255, 255, 255, 0))
    base.putalpha(outline)
    shadow = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    shadow.putalpha(outline.filter(ImageFilter.GaussianBlur(4)).point(lambda v: int(v * 0.35)))
    out = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    out.alpha_composite(shadow, (2, 4))
    out.alpha_composite(base)
    out.alpha_composite(img)
    return out

if __name__ == "__main__":
    outdir = sys.argv[1]
    frames = [frame(i) for i in range(N)]
    # timing: hold some moments longer
    durs = []
    for i in range(N):
        ms = 1000 // FPS
        if i in (7, 25): ms = 350
        if i == N - 1: ms = 500
        durs.append(ms)
    keep=[i for i in range(N) if i%2==0 or i in (9,11)]
    af=[frames[i] for i in keep]
    ad=[]
    for n,i in enumerate(keep):
        nxt = keep[n+1] if n+1<len(keep) else N
        ad.append(sum(durs[i:nxt]))
    af[0].save(f"{outdir}/seen_sticker.webp", save_all=True, append_images=af[1:],
                   duration=ad, loop=0, quality=QUALITY, method=6, lossless=False)
    for k in (0, 10, 18, 32):
        frames[k].save(f"{outdir}/preview_{k}.png")
    # tray icon 96x96 for sticker packs
    frames[32].resize((96, 96), Image.LANCZOS).save(f"{outdir}/tray_icon.png")
    # static fallback sticker
    frames[32].save(f"{outdir}/seen_sticker_static.webp", quality=85, method=6)
