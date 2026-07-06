"""
resumes/parser.py

Utility module for extracting plain text from uploaded resume files.
Supports PDF (.pdf) and Word (.docx) formats.

Extraction strategy for PDFs:
  1. Try pdfplumber  (fast, works on text-based PDFs)
  2. If pdfplumber returns empty  →  OCR fallback via pdf2image + pytesseract
     (handles scanned / image-only PDFs)

Usage:
    from resumes.parser import extract_text_from_resume
    text = extract_text_from_resume("/path/to/file.pdf")
"""

import os


# ── OCR fallback ───────────────────────────────────────────────────────────────

def _ocr_pdf_fallback(file_path: str) -> str:
    """
    Convert each PDF page to an image and run Tesseract OCR on it.

    Requires:
      - pdf2image  (pip install pdf2image)
      - pytesseract (pip install pytesseract)
      - Tesseract binary installed on the system:
          Windows → https://github.com/UB-Mannheim/tesseract/wiki
          Ubuntu  → sudo apt install tesseract-ocr
          macOS   → brew install tesseract

    Returns extracted text, or empty string if Tesseract is unavailable.
    """
    try:
        import pytesseract
        from pdf2image import convert_from_path

        # If Tesseract is installed in a non-default Windows path, set it here:
        # pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

        print("[ResumeParser] pdfplumber returned empty — trying OCR fallback...")

        pages = convert_from_path(file_path, dpi=300)
        page_texts = []
        for i, page_image in enumerate(pages):
            text = pytesseract.image_to_string(page_image, lang="eng")
            if text.strip():
                page_texts.append(text)
            print(f"[ResumeParser] OCR page {i + 1}: {len(text.strip())} chars extracted")

        result = "\n".join(page_texts).strip()
        if result:
            print(f"[ResumeParser] OCR succeeded — {len(result)} total chars extracted")
        else:
            print("[ResumeParser] OCR returned no text either")
        return result

    except pytesseract.TesseractNotFoundError:
        print(
            "[ResumeParser] Tesseract binary not found on this system.\n"
            "  Install it to enable OCR for scanned PDFs:\n"
            "  Windows → https://github.com/UB-Mannheim/tesseract/wiki\n"
            "  Ubuntu  → sudo apt install tesseract-ocr\n"
            "  macOS   → brew install tesseract"
        )
        return ""
    except Exception as e:
        print(f"[ResumeParser] OCR fallback failed: {e}")
        return ""


# ── PDF extraction ─────────────────────────────────────────────────────────────

def extract_text_from_pdf(file_path: str) -> str:
    """
    Extract plain text from a PDF.

    Strategy:
      - pdfplumber first (fast, accurate for text-based PDFs)
      - OCR fallback if pdfplumber yields no usable text
    """
    import pdfplumber

    pages_text = []
    try:
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text and page_text.strip():
                    pages_text.append(page_text.strip())
    except Exception as e:
        print(f"[ResumeParser] pdfplumber error: {e}")

    text = "\n".join(pages_text).strip()

    if text:
        print(f"[ResumeParser] pdfplumber extracted {len(text)} chars")
        return text

    # pdfplumber returned nothing — scanned PDF, try OCR
    return _ocr_pdf_fallback(file_path)


# ── DOCX extraction ────────────────────────────────────────────────────────────

def extract_text_from_docx(file_path: str) -> str:
    """Extract plain text from a Word (.docx) file using python-docx."""
    from docx import Document

    doc = Document(file_path)
    paragraphs = [para.text for para in doc.paragraphs if para.text.strip()]
    return "\n".join(paragraphs)


# ── Public entry point ─────────────────────────────────────────────────────────

def extract_text_from_resume(file_path: str) -> str:
    """
    Detect file type by extension and extract plain text.

    Returns:
        Extracted text as a string.
        Empty string if parsing fails or file type is unsupported.
    """
    _, ext = os.path.splitext(file_path)
    ext = ext.lower()

    try:
        if ext == ".pdf":
            return extract_text_from_pdf(file_path)
        elif ext == ".docx":
            return extract_text_from_docx(file_path)
        else:
            raise ValueError(
                f"Unsupported file type: '{ext}'. Only .pdf and .docx are supported."
            )
    except ValueError as e:
        print(f"[ResumeParser] File type error: {e}")
        return ""
    except Exception as e:
        print(f"[ResumeParser] Failed to parse '{file_path}': {e}")
        return ""
