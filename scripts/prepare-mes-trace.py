#!/usr/bin/env python3
"""重庆超力追溯 MES 的证据图：追溯中心截图脱敏。

源图：D:\\mes\\MES系统功能操作汇报\\assets\\trace_result.png（1080x640）
处理：裁掉左侧导航与平台品牌区（含残留标）→ 序列号列马赛克 → 输出 webp/jpg。
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(r"D:\mes\MES系统功能操作汇报\assets\trace_result.png")
OUT = ROOT / "public" / "showcase" / "projects"

CROP = (240, 56, 1080, 640)
SN_BOX = (44, 246, 232, 584)  # 相对裁切后的坐标：SN 列
MOSAIC = 8
# 裁切后左上角残留的平台标识，用该行背景色抹掉
WIPE = (0, 0, 36, 54)


def mosaic(img: Image.Image, box: tuple[int, int, int, int], block: int) -> None:
    region = img.crop(box)
    small = region.resize(
        (max(1, region.width // block), max(1, region.height // block)),
        Image.BILINEAR,
    )
    img.paste(small.resize(region.size, Image.NEAREST), box[:2])


def main() -> None:
    img = Image.open(SRC).convert("RGB").crop(CROP)
    bg = img.getpixel((120, 12))
    img.paste(bg, WIPE)
    mosaic(img, SN_BOX, MOSAIC)
    img = img.filter(ImageFilter.GaussianBlur(0.3))
    img.save(OUT / "mes-trace-center.webp", quality=86, method=6)
    img.save(OUT / "mes-trace-center.jpg", quality=86, optimize=True)
    print("ok", (OUT / "mes-trace-center.webp").stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
