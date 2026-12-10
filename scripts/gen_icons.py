import math
import os
from PIL import Image, ImageDraw

RES = r"E:\Antigravity 1\healing-merge-game\android\app\src\main\res"


def draw_cloud_mascot(size: int, pad_ratio: float = 0.0, with_bg: bool = True) -> Image.Image:
    # Oversample 2x for crisp antialiasing
    S = size * 2
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    if with_bg:
        # Warm pastel sky-to-cream vertical gradient background
        for y in range(S):
            t = y / max(1, S - 1)
            r = int(234 + (255 - 234) * t)
            g = int(246 + (244 - 246) * t)
            b = int(255 + (224 - 255) * t)
            draw.line([(0, y), (S, y)], fill=(r, g, b, 255))

    cx, cy = S * 0.5, S * 0.52
    scale = (1.0 - pad_ratio * 2) * (S / 1024.0)

    def pt(x, y):
        return (cx + x * scale, cy + y * scale)

    def circle(x, y, rad, fill, outline=None, width=0):
        px, py = pt(x, y)
        rr = rad * scale
        draw.ellipse(
            [px - rr, py - rr, px + rr, py + rr],
            fill=fill,
            outline=outline,
            width=max(1, int(width * scale)) if width else 0,
        )

    # Soft sunny halo behind mascot
    circle(0, -18, 345, (255, 224, 130, 125))
    circle(0, -18, 285, (255, 212, 102, 190))

    # Cute pastel sun rays (8 petals)
    for i in range(8):
        ang = i * math.pi / 4.0 + math.pi / 8.0
        rx = math.cos(ang) * 295
        ry = math.sin(ang) * 295 - 18
        circle(rx, ry, 44, (255, 209, 102, 235))

    # Fluffy cloud body (warm wood outline + creamy white fill)
    outline_col = (122, 92, 72, 255)
    cloud_col = (255, 252, 245, 255)
    puffs = [
        (-165, 55, 138),
        (165, 55, 138),
        (-95, -72, 152),
        (95, -72, 152),
        (0, -112, 165),
        (0, 68, 178),
    ]
    for x, y, r in puffs:
        circle(x, y, r + 14, outline_col)
    for x, y, r in puffs:
        circle(x, y, r, cloud_col)

    # Little mint leaf sprout on top
    circle(-26, -278, 38, (126, 214, 167, 255), outline_col, 10)
    circle(28, -264, 32, (158, 228, 186, 255), outline_col, 10)

    # Rosy cheeks
    circle(-118, 38, 36, (255, 168, 174, 210))
    circle(118, 38, 36, (255, 168, 174, 210))

    # Happy cute eyes
    circle(-74, -10, 26, (93, 64, 55, 255))
    circle(74, -10, 26, (93, 64, 55, 255))
    circle(-82, -18, 9, (255, 255, 255, 255))
    circle(66, -18, 9, (255, 255, 255, 255))

    # Sweet smile arc
    sx0, sy0 = pt(-44, 12)
    sx1, sy1 = pt(44, 72)
    draw.arc([sx0, sy0, sx1, sy1], start=15, end=165, fill=(93, 64, 55, 255), width=max(2, int(15 * scale)))

    # Little sparkling stars
    for x, y, r, col in [
        (-285, -240, 24, (255, 158, 157, 245)),
        (295, -215, 20, (126, 214, 167, 245)),
        (275, 225, 18, (255, 209, 102, 245)),
    ]:
        circle(x, y, r, col)

    return img.resize((size, size), Image.Resampling.LANCZOS)


def make_round(img: Image.Image) -> Image.Image:
    w, h = img.size
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, w - 1, h - 1], fill=255)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out


def main():
    densities = {
        "mipmap-mdpi": (48, 108),
        "mipmap-hdpi": (72, 162),
        "mipmap-xhdpi": (96, 216),
        "mipmap-xxhdpi": (144, 324),
        "mipmap-xxxhdpi": (192, 432),
    }
    for folder, (legacy_sz, fg_sz) in densities.items():
        d = os.path.join(RES, folder)
        os.makedirs(d, exist_ok=True)
        icon = draw_cloud_mascot(legacy_sz, pad_ratio=0.04, with_bg=True)
        icon.save(os.path.join(d, "ic_launcher.png"))
        make_round(icon).save(os.path.join(d, "ic_launcher_round.png"))
        fg = draw_cloud_mascot(fg_sz, pad_ratio=0.18, with_bg=False)
        fg.save(os.path.join(d, "ic_launcher_foreground.png"))

    # Update adaptive icon background color to warm cream
    bg_xml = os.path.join(RES, "values", "ic_launcher_background.xml")
    with open(bg_xml, "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#FFF4E0</color>\n</resources>\n')

    # Save 512px icon into public/icon-512.png for download page & favicon
    pub_icon = draw_cloud_mascot(512, pad_ratio=0.04, with_bg=True)
    pub_dir = r"E:\Antigravity 1\healing-merge-game\public"
    os.makedirs(pub_dir, exist_ok=True)
    pub_icon.save(os.path.join(pub_dir, "icon-512.png"))

    # Replace splash screens with warm pastel cream + centered mascot
    for dp, _, fns in os.walk(RES):
        for fn in fns:
            if fn == "splash.png":
                p = os.path.join(dp, fn)
                with Image.open(p) as orig:
                    w, h = orig.size
                canvas = Image.new("RGBA", (w, h), (255, 248, 238, 255))
                m_sz = int(min(w, h) * 0.42)
                mascot = draw_cloud_mascot(m_sz, pad_ratio=0.04, with_bg=False)
                canvas.paste(mascot, ((w - m_sz) // 2, (h - m_sz) // 2), mascot)
                canvas.convert("RGB").save(p, "PNG")

    print("Generated all Android icons, splashes, and public/icon-512.png")


if __name__ == "__main__":
    main()
