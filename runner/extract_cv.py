"""Simple CV extractor for Aptivra (Week 9: C03/C04).

Takes a PDF or DOCX path on the command line and prints one JSON object to stdout:
- status: ready | needs_clarification | failed_unreadable
- pages_total, pages_processed, mismatch_ratio
- passages: [{id, page, source, text}]
- fields: {name, email, skills, experience, education, projects}
- flags: ['hidden_text'] if hidden white/invisible text is detected
"""

import json
import logging
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import docx
import pypdf
import pytesseract

logging.getLogger("pypdf").setLevel(logging.ERROR)

MAX_PAGES = 10
MISMATCH_LIMIT = 0.10
SECTION_HEADINGS = ("summary", "skills", "experience", "education", "projects")


def extract_words(text: str) -> set[str]:
    """Return lowercase alphanumeric words (3+ chars) for mismatch comparison."""
    return set(re.findall(r"[a-z0-9]{3,}", text.lower()))


def read_native_pages(file_path: Path) -> list[str]:
    """Read embedded text page by page from PDF or text/tables from DOCX."""
    if file_path.suffix.lower() == ".docx":
        document = docx.Document(str(file_path))
        parts = [p.text.strip() for p in document.paragraphs if p.text.strip()]
        seen_cells: set[int] = set()
        for table in document.tables:
            for row in table.rows:
                cells: list[str] = []
                for cell in row.cells:
                    if id(cell._tc) in seen_cells:
                        continue
                    seen_cells.add(id(cell._tc))
                    cell_text = cell.text.strip()
                    if cell_text:
                        cells.append(cell_text)
                if cells:
                    parts.append(" | ".join(cells))
        full_text = "\n".join(parts)
        return [full_text] if full_text else [""]

    reader = pypdf.PdfReader(str(file_path))
    return [page.extract_text() or "" for page in reader.pages[:MAX_PAGES]]


def render_pdf_to_images(pdf_path: Path) -> list:
    """Render up to MAX_PAGES PDF pages to PIL images using pypdfium2 or pymupdf."""
    try:
        import pypdfium2

        pdf_doc = pypdfium2.PdfDocument(str(pdf_path))
        try:
            return [pdf_doc[i].render(scale=2).to_pil() for i in range(min(len(pdf_doc), MAX_PAGES))]
        finally:
            pdf_doc.close()
    except ImportError:
        pass

    try:
        import pymupdf
        from PIL import Image

        pdf_doc = pymupdf.open(str(pdf_path))
        try:
            images = []
            for i in range(min(len(pdf_doc), MAX_PAGES)):
                pix = pdf_doc[i].get_pixmap(dpi=144, alpha=False)
                images.append(Image.frombytes("RGB", (pix.width, pix.height), pix.samples))
            return images
        finally:
            pdf_doc.close()
    except ImportError:
        return []


def read_ocr_pages(file_path: Path) -> list[str] | None:
    """Render pages as images and run Tesseract OCR, or return None if OCR tools are unavailable."""
    if shutil.which("tesseract") is None:
        return None

    if file_path.suffix.lower() == ".docx":
        if shutil.which("soffice") is None:
            return None
        with tempfile.TemporaryDirectory() as temp_dir:
            subprocess.run(
                ["soffice", "--headless", "--convert-to", "pdf", "--outdir", temp_dir, str(file_path)],
                check=True,
                capture_output=True,
            )
            images = render_pdf_to_images(Path(temp_dir) / f"{file_path.stem}.pdf")
    else:
        images = render_pdf_to_images(file_path)

    if not images:
        return None

    return [pytesseract.image_to_string(img) or "" for img in images]


def build_passages(pages: list[str], source: str) -> list[dict]:
    """Split each page's non-empty lines into small passage references (p1-1, p1-2...)."""
    passages: list[dict] = []
    for page_num, page_text in enumerate(pages, start=1):
        lines = [line.strip().lstrip("\u007f•-* ").strip() for line in page_text.splitlines()]
        lines = [line for line in lines if line]
        for idx, line in enumerate(lines, start=1):
            passages.append({
                "id": f"p{page_num}-{idx}",
                "page": page_num,
                "source": source,
                "text": line,
            })
    return passages


def parse_fields(full_text: str) -> dict:
    """Extract basic CV fields using simple heading rules (no AI required)."""
    lines = [line.strip().lstrip("\u007f•-* ").strip() for line in full_text.splitlines()]
    lines = [line for line in lines if line]

    sections: dict[str, list[str]] = {}
    current_section = None

    for line in lines:
        cleaned_heading = line.rstrip(":").strip().lower()
        if cleaned_heading in SECTION_HEADINGS:
            current_section = cleaned_heading
            sections.setdefault(current_section, [])
        elif current_section is not None:
            sections[current_section].append(line)

    # Extract email using a simple regex
    email_match = re.search(r"[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}", full_text)

    # Split comma-separated skills inside the Skills section
    skills_raw = " ".join(sections.get("skills", []))
    skills = [item.strip() for item in re.split(r"[,•|]", skills_raw) if item.strip()]

    return {
        "name": lines[0] if lines else "",
        "email": email_match.group(0) if email_match else "",
        "skills": skills,
        "experience": sections.get("experience", []),
        "education": sections.get("education", []),
        "projects": sections.get("projects", []),
    }


def extract_cv(file_path: Path) -> dict:
    """Run extraction, OCR comparison, and structured parsing on one CV file."""
    if not file_path.exists():
        return {
            "status": "failed_unreadable",
            "pages_total": 0,
            "pages_processed": 0,
            "mismatch_ratio": 0.0,
            "passages": [],
            "fields": {},
            "flags": [],
            "error": "CV file was not found on disk.",
        }

    try:
        native_pages = read_native_pages(file_path)
        ocr_pages = read_ocr_pages(file_path)
    except Exception as exc:
        return {
            "status": "failed_unreadable",
            "pages_total": 0,
            "pages_processed": 0,
            "mismatch_ratio": 0.0,
            "passages": [],
            "fields": {},
            "flags": [],
            "error": f"Could not read this document ({type(exc).__name__}). Please upload a clean PDF or DOCX.",
        }

    native_text = "\n".join(native_pages)
    native_words = extract_words(native_text)

    if ocr_pages is None:
        if not native_words:
            return {
                "status": "failed_unreadable",
                "pages_total": len(native_pages),
                "pages_processed": 0,
                "mismatch_ratio": 0.0,
                "passages": [],
                "fields": {},
                "flags": [],
                "error": "No readable text found. Scanned files require OCR tools on the server.",
            }
        pages_total = len(native_pages)
        pages_processed = len(native_pages)
        ocr_words: set[str] = set()
        mismatch_ratio = 0.0
    else:
        pages_total = max(len(native_pages), len(ocr_pages))
        if file_path.suffix.lower() == ".docx":
            pages_processed = pages_total if (native_words or any(p.strip() for p in ocr_pages)) else 0
        else:
            pages_processed = len(ocr_pages) if not native_words else len(native_pages)

        ocr_words = extract_words("\n".join(ocr_pages))
        if native_words:
            mismatch_ratio = round(len(native_words - ocr_words) / len(native_words), 2)
        else:
            mismatch_ratio = 0.0

    # Choose OCR text for scanned documents, otherwise native text
    if native_words:
        chosen_pages = native_pages
        source_type = "native"
    else:
        chosen_pages = ocr_pages or []
        source_type = "ocr"

    full_text = "\n".join(chosen_pages)

    # If neither native nor OCR found any readable words, treat as unreadable
    if not extract_words(full_text):
        return {
            "status": "failed_unreadable",
            "pages_total": pages_total,
            "pages_processed": pages_processed,
            "mismatch_ratio": mismatch_ratio,
            "passages": [],
            "fields": {},
            "flags": [],
            "error": "No readable text could be extracted from this file.",
        }

    flags: list[str] = []
    status = "ready"
    error_message = None

    # Flag documents that hide text from visual rendering (mismatch > 10%)
    if ocr_pages is not None and native_words and mismatch_ratio > MISMATCH_LIMIT:
        status = "needs_clarification"
        flags.append("hidden_text")
        error_message = "Hidden or unreadable text mismatch detected between document text and page image."
        if ocr_words:
            chosen_pages = ocr_pages
            source_type = "ocr"
            full_text = "\n".join(chosen_pages)

    return {
        "status": status,
        "pages_total": pages_total,
        "pages_processed": pages_processed,
        "mismatch_ratio": mismatch_ratio,
        "passages": build_passages(chosen_pages, source_type),
        "fields": parse_fields(full_text),
        "flags": flags,
        "error": error_message,
    }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"status": "failed_unreadable", "error": "Missing file path argument."}))
        sys.exit(1)

    result = extract_cv(Path(sys.argv[1]))
    print(json.dumps(result))
