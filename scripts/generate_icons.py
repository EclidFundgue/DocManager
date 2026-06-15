"""Resize a source image into app icons with rounded corners."""
import argparse
from pathlib import Path
from PIL import Image, ImageDraw

ICONS_DIR = Path(__file__).resolve().parent.parent / "src-tauri" / "icons"

# Radius ratio — controls how rounded the corners are (0 = square, 0.5 = circle)
RADIUS_RATIO = 0.2

# Supersampling factor for anti-aliased rounded corners
SUPERSAMPLE = 4

# Output sizes: (filename, size)
PNG_SIZES = [
    ("32x32.png", 32),
    ("128x128.png", 128),
    ("128x128@2x.png", 256),
]

# icon.ico sizes (Windows) — multiple sizes embedded in a single .ico
ICO_SIZES = [(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)]


def rounded_rect_mask(size: tuple[int, int], radius: int) -> Image.Image:
    """Create an anti-aliased alpha mask with rounded corners using supersampling."""
    sw, sh = size[0] * SUPERSAMPLE, size[1] * SUPERSAMPLE
    sr = radius * SUPERSAMPLE
    highres = Image.new("L", (sw, sh), 0)
    draw = ImageDraw.Draw(highres)
    draw.rounded_rectangle([(0, 0), (sw - 1, sh - 1)], radius=sr, fill=255)
    return highres.resize(size, Image.LANCZOS)


def apply_rounded_corners(img: Image.Image, radius_ratio: float = RADIUS_RATIO) -> Image.Image:
    """Apply rounded corners to an image using anti-aliased alpha mask."""
    img = img.convert("RGBA")
    size = img.size
    radius = int(min(size) * radius_ratio)
    mask = rounded_rect_mask(size, radius)
    img.putalpha(mask)
    return img


def main(source: Path):
    if not source.exists():
        print(f"[ERROR] Source image not found: {source}")
        return

    img = Image.open(source).convert("RGBA")
    print(f"[INFO] Loaded source: {source} ({img.size[0]}x{img.size[1]})")

    # Generate PNG icons
    for filename, size in PNG_SIZES:
        # Crop to square from center, then resize
        min_dim = min(img.size)
        left = (img.size[0] - min_dim) // 2
        top = (img.size[1] - min_dim) // 2
        square = img.crop((left, top, left + min_dim, top + min_dim))

        resized = square.resize((size, size), Image.LANCZOS)
        rounded = apply_rounded_corners(resized)

        output_path = ICONS_DIR / filename
        rounded.save(output_path, "PNG")
        print(f"   {filename} ({size}x{size})")

    # Generate icon.ico (Windows) — Pillow auto-resizes for each embedded size
    min_dim = min(img.size)
    left = (img.size[0] - min_dim) // 2
    top = (img.size[1] - min_dim) // 2
    square = img.crop((left, top, left + min_dim, top + min_dim))
    base_ico = square.resize((256, 256), Image.LANCZOS)
    base_ico = apply_rounded_corners(base_ico)

    ico_path = ICONS_DIR / "icon.ico"
    base_ico.save(ico_path, format="ICO", sizes=ICO_SIZES)
    print(f"   icon.ico {[s[0] for s in ICO_SIZES]}")

    # Generate icon.icns (macOS) — save a 1024 PNG as placeholder
    icns_img = square.resize((1024, 1024), Image.LANCZOS)
    icns_img = apply_rounded_corners(icns_img)
    icns_path = ICONS_DIR / "icon.icns"
    icns_img.save(icns_path, "PNG")
    # Note: true .icns requires macOS-only tools; PNG renamed to .icns as fallback
    print(f"   icon.icns (1024x1024, PNG fallback)")

    print("[INFO] Done")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Resize a source image into Tauri app icons with rounded corners."
    )
    parser.add_argument(
        "source",
        type=Path,
        help="Path to the source image",
    )
    args = parser.parse_args()
    main(args.source)
