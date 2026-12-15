#!/usr/bin/env python3
"""准备实习公司 logo 资产（public/brand）。

来源：
- 引力云：D:\\yinliyun\\JeeLowCode-Web\\src\\assets\\imgs\\logo.png（客户项目内的品牌图）
- 福鑫数科：https://www.fusiontech.cn/images/logo.png

只做三件事：裁出图标本体、白底转透明、输出网页用的 128/256 尺寸 PNG + WebP。
不重绘、不改色，保留原始品牌图形。
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "brand"
SRC = OUT


def trim_alpha(img: Image.Image, pad: int = 2) -> Image.Image:
    bbox = img.getbbox()
    if not bbox:
        return img
    l, t, r, b = bbox
    l = max(0, l - pad)
    t = max(0, t - pad)
    r = min(img.width, r + pad)
    b = min(img.height, b + pad)
    return img.crop((l, t, r, b))


def white_to_alpha(img: Image.Image, threshold: int = 246) -> Image.Image:
    """把接近纯白的像素做成透明，边缘按亮度做半透明，避免白边。"""
    img = img.convert("RGBA")
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if r >= threshold and g >= threshold and b >= threshold:
                px[x, y] = (r, g, b, 0)
            elif r > 225 and g > 225 and b > 225:
                # 接近白的边缘：亮度越高越透明
                lum = (r + g + b) / 3
                alpha = max(0, min(255, int((255 - lum) / 30 * 255)))
                px[x, y] = (r, g, b, min(a, alpha))
    return img


def square(img: Image.Image, size: int = 256, pad_ratio: float = 0.1) -> Image.Image:
    """把非正方形图标放进正方形画布，等比缩放到画布内并居中。"""
    side = max(img.width, img.height)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(img, ((side - img.width) // 2, (side - img.height) // 2), img)
    inner = int(size * (1 - pad_ratio * 2))
    scaled = canvas.resize((inner, inner), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(scaled, ((size - inner) // 2, (size - inner) // 2), scaled)
    return out


def build_yinliyun() -> None:
    src = Image.open(SRC / "yinliyun-source.png").convert("RGBA")
    # 原图 480x443：上半部分是云形标，下半部分是「引力云」字标。
    mark = src.crop((0, 0, src.width, 306))
    mark = white_to_alpha(mark)
    mark = trim_alpha(mark, pad=6)
    mark = square(mark, 256, pad_ratio=0.02)
    mark.save(OUT / "yinliyun-mark.png", optimize=True)
    mark.resize((128, 128), Image.LANCZOS).save(OUT / "yinliyun-mark-128.png", optimize=True)
    mark.save(OUT / "yinliyun-mark.webp", quality=92, method=6)

    lockup = white_to_alpha(src)
    lockup = trim_alpha(lockup, pad=6)
    lockup.save(OUT / "yinliyun-lockup.png", optimize=True)


def build_fusionai() -> None:
    src = Image.open(SRC / "fusionai-source.png").convert("RGBA")
    # 原图 202x51：左侧是橙色双叶图形，右侧是 Fusion Ai 字标。
    icon = src.crop((0, 0, 46, src.height))
    icon = white_to_alpha(icon)
    icon = trim_alpha(icon, pad=4)
    icon = square(icon, 256, pad_ratio=0.06)
    icon.save(OUT / "fusionai-mark.png", optimize=True)
    icon.resize((128, 128), Image.LANCZOS).save(OUT / "fusionai-mark-128.png", optimize=True)
    icon.save(OUT / "fusionai-mark.webp", quality=92, method=6)

    whole = white_to_alpha(src)
    whole = trim_alpha(whole, pad=6)
    whole.save(OUT / "fusionai-lockup.png", optimize=True)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    build_yinliyun()
    build_fusionai()
    for path in sorted(OUT.glob("*")):
        print(f"{path.name:28s} {path.stat().st_size / 1024:7.1f} KB")
