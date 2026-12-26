"""Generate the site icons (a terracotta circle) without a design tool.

Run: uv run --with pillow python scripts/make-icons.py
Writes app/icon.png (256), app/apple-icon.png (180, paper background) and app/favicon.ico.
app/icon.svg is hand-written and kept alongside them.
"""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "app"
ACCENT = "#a8502a"
PAPER = "#fbf9f3"


def circle(size: int, bg: str | None, r_frac: float, ss: int = 4) -> Image.Image:
    s = size * ss
    img = Image.new("RGBA", (s, s), bg or (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    r = s * r_frac
    c = s / 2
    d.ellipse((c - r, c - r, c + r, c + r), fill=ACCENT)
    return img.resize((size, size), Image.LANCZOS)


def main() -> None:
    APP.mkdir(exist_ok=True)
    circle(256, None, 0.47).save(APP / "icon.png")
    circle(180, PAPER, 0.39).save(APP / "apple-icon.png")
    icon = circle(48, None, 0.47)
    icon.save(APP / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    print("wrote app/icon.png, app/apple-icon.png, app/favicon.ico")


if __name__ == "__main__":
    main()
