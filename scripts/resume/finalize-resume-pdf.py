"""Finalise the public resume PDFs: clean metadata and render the preview image.

Run after `node scripts/resume/print-fde-resume.cjs`:

    python scripts/resume/finalize-resume-pdf.py
"""
from pathlib import Path

import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PDF = ROOT / "public/resume/zhangdongdong-resume-2026-12.pdf"
PREVIEW = ROOT / "public/resume/zhangdongdong-resume-2026-12-preview.webp"
FULL = ROOT / "public/resume/zhangdongdong-resume.pdf"


def clean_metadata(path: Path, title: str, subject: str, keywords: str) -> None:
    doc = pymupdf.open(path)
    doc.set_metadata(
        {
            "title": title,
            "author": "张栋栋",
            "subject": subject,
            "keywords": keywords,
            "creator": "",
            "producer": "",
            "creationDate": "",
            "modDate": "",
        }
    )
    doc.saveIncr()
    doc.close()


def main() -> None:
    doc = pymupdf.open(PDF)
    if doc.page_count != 1:
        raise SystemExit(f"expected 1 page, got {doc.page_count}")
    doc.close()
    clean_metadata(
        PDF,
        "张栋栋 - FDE / 全栈开发工程师",
        "FDE / 全栈开发工程师 · AI 应用交付 · AI + 医疗",
        "FDE, 全栈开发, AI 应用交付, 医疗 AI, 简历",
    )

    doc = pymupdf.open(PDF)
    page = doc[0]
    zoom = 1100 / page.rect.width
    pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
    png = PREVIEW.with_suffix(".png")
    pix.save(png)
    with Image.open(png) as image:
        image.save(PREVIEW, "WEBP", quality=82, method=6)
    png.unlink()
    print(f"[finalize-resume] {PREVIEW.name} {PREVIEW.stat().st_size} bytes, {pix.width}x{pix.height}")

    if FULL.exists():
        clean_metadata(
            FULL,
            "张栋栋 - 完整版简历（网页打印）",
            "张栋栋 · FDE / 全栈开发工程师 · 完整版简历",
            "FDE, 全栈开发, 简历, 完整版",
        )
        print(f"[finalize-resume] {FULL.name} metadata cleaned")


if __name__ == "__main__":
    main()
