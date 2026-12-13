"""Regenerates the Android launcher icons and splash images (needs: pip install pillow).
Run from the project root:  python3 scripts/generate-android-assets.py
Writes into android/app/src/main/res. The glyph is a simple vault door in the app's accent colour."""
from PIL import Image, ImageDraw
from pathlib import Path

RES = Path('android/app/src/main/res')
BG, ACC = (14, 16, 19, 255), (124, 131, 240, 255)
SS = 4  # supersampling factor for smooth edges


def glyph(box_px: int) -> Image.Image:
    """Vault glyph whose visible square is `box_px` wide, on a transparent square canvas."""
    canvas = round(box_px * 24 / 18)
    n = canvas * SS
    u = n / 24
    im = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    w = round(1.7 * u)
    d.rounded_rectangle([3 * u, 3 * u, 21 * u, 21 * u], radius=2.6 * u, outline=ACC, width=w)   # door frame
    d.ellipse([10 * u, 10 * u, 14 * u, 14 * u], outline=ACC, width=w)                              # dial
    for sx in (-1, 1):
        for sy in (-1, 1):
            bolt = (12 + sx * 4.5, 12 + sy * 4.5)
            a = (12 + sx * 4.1, 12 + sy * 4.1)    # spoke: from just inside the bolt ...
            b = (12 + sx * 1.4, 12 + sy * 1.4)    # ... to the dial edge
            d.line([a[0] * u, a[1] * u, b[0] * u, b[1] * u], fill=ACC, width=w)
            r = 1.05 * u
            d.ellipse([bolt[0] * u - r, bolt[1] * u - r, bolt[0] * u + r, bolt[1] * u + r], fill=ACC)
    return im.resize((canvas, canvas), Image.LANCZOS)


def paste_center(base: Image.Image, g: Image.Image):
    base.alpha_composite(g, ((base.width - g.width) // 2, (base.height - g.height) // 2))


def save(im: Image.Image, rel: str):
    p = RES / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    im.save(p, optimize=True)


# Launcher icons: legacy square + round (48dp), adaptive foreground (108dp, glyph kept inside the 66dp safe zone)
for name, scale in {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}.items():
    s = round(48 * scale)
    sq = Image.new('RGBA', (s * SS, s * SS), (0, 0, 0, 0))
    ImageDraw.Draw(sq).rounded_rectangle([0, 0, s * SS - 1, s * SS - 1], radius=s * SS * 0.22, fill=BG)
    sq = sq.resize((s, s), Image.LANCZOS)
    paste_center(sq, glyph(round(s * 0.6)))
    save(sq, f'mipmap-{name}/ic_launcher.png')
    rd = Image.new('RGBA', (s * SS, s * SS), (0, 0, 0, 0))
    ImageDraw.Draw(rd).ellipse([0, 0, s * SS - 1, s * SS - 1], fill=BG)
    rd = rd.resize((s, s), Image.LANCZOS)
    paste_center(rd, glyph(round(s * 0.54)))
    save(rd, f'mipmap-{name}/ic_launcher_round.png')
    f = round(108 * scale)
    fg = Image.new('RGBA', (f, f), (0, 0, 0, 0))
    paste_center(fg, glyph(round(f * 44 / 108)))
    save(fg, f'mipmap-{name}/ic_launcher_foreground.png')

# Android 12+ splash icon: 288dp canvas, glyph inside the 192dp circle
si = Image.new('RGBA', (1152, 1152), (0, 0, 0, 0))
paste_center(si, glyph(round(1152 * 120 / 288)))
save(si, 'drawable-xxxhdpi/splash_icon.png')

# Full-screen splash images (used before Android 12 and as window background)
sizes = {'drawable': (480, 320), 'drawable-land-mdpi': (480, 320), 'drawable-land-hdpi': (800, 480), 'drawable-land-xhdpi': (1280, 720),
         'drawable-land-xxhdpi': (1600, 960), 'drawable-land-xxxhdpi': (1920, 1280), 'drawable-port-mdpi': (320, 480),
         'drawable-port-hdpi': (480, 800), 'drawable-port-xhdpi': (720, 1280), 'drawable-port-xxhdpi': (960, 1600), 'drawable-port-xxxhdpi': (1280, 1920)}
for folder, (w, h) in sizes.items():
    im = Image.new('RGBA', (w, h), BG)
    paste_center(im, glyph(round(min(w, h) * 0.22)))
    save(im.convert('RGB'), f'{folder}/splash.png')
print('assets written')
