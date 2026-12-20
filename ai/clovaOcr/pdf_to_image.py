"""
PDF to Image Converter using pypdfium2.
Converts PDF pages to images for OCR processing.
"""

import io
from typing import List, Optional
from pathlib import Path

import pypdfium2 as pdfium
from PIL import Image


class PDFToImageConverter:
    """Converts PDF pages to images for OCR processing."""

    def __init__(self, dpi: int = 300, image_format: str = 'PNG'):
        """
        Initialize the converter.

        Args:
            dpi: Resolution for rendering (default: 300 for good OCR quality)
            image_format: Output image format ('PNG' or 'JPEG')
        """
        self.dpi = dpi
        self.image_format = image_format.upper()
        self.scale = dpi / 72  # PDF uses 72 DPI as base

    def convert(self, pdf_path: str) -> List[bytes]:
        """
        Convert all pages of a PDF to images.

        Args:
            pdf_path: Path to the PDF file

        Returns:
            List of image bytes for each page
        """
        pdf_path = Path(pdf_path)
        if not pdf_path.exists():
            raise FileNotFoundError(f"PDF file not found: {pdf_path}")

        images = []
        pdf = pdfium.PdfDocument(str(pdf_path))

        try:
            for page_num in range(len(pdf)):
                image_bytes = self._render_page(pdf, page_num)
                images.append(image_bytes)
        finally:
            pdf.close()

        return images

    def convert_page(self, pdf_path: str, page_num: int) -> bytes:
        """
        Convert a single page of a PDF to an image.

        Args:
            pdf_path: Path to the PDF file
            page_num: Page number (0-indexed)

        Returns:
            Image bytes for the specified page
        """
        pdf_path = Path(pdf_path)
        if not pdf_path.exists():
            raise FileNotFoundError(f"PDF file not found: {pdf_path}")

        pdf = pdfium.PdfDocument(str(pdf_path))

        try:
            if page_num < 0 or page_num >= len(pdf):
                raise ValueError(f"Page number {page_num} out of range (0-{len(pdf)-1})")

            return self._render_page(pdf, page_num)
        finally:
            pdf.close()

    def get_page_count(self, pdf_path: str) -> int:
        """
        Get the total number of pages in a PDF.

        Args:
            pdf_path: Path to the PDF file

        Returns:
            Number of pages
        """
        pdf_path = Path(pdf_path)
        if not pdf_path.exists():
            raise FileNotFoundError(f"PDF file not found: {pdf_path}")

        pdf = pdfium.PdfDocument(str(pdf_path))
        try:
            return len(pdf)
        finally:
            pdf.close()

    def _render_page(self, pdf: pdfium.PdfDocument, page_num: int) -> bytes:
        """
        Render a single page to image bytes.

        Args:
            pdf: Open PDF document
            page_num: Page number (0-indexed)

        Returns:
            Image bytes
        """
        page = pdf[page_num]

        # Render page to bitmap
        bitmap = page.render(scale=self.scale)

        # Convert to PIL Image
        pil_image = bitmap.to_pil()

        # Convert to bytes
        buffer = io.BytesIO()
        pil_image.save(buffer, format=self.image_format)
        buffer.seek(0)

        return buffer.getvalue()

    def convert_to_file(self, pdf_path: str, output_dir: str,
                        prefix: str = 'page') -> List[str]:
        """
        Convert PDF pages to image files.

        Args:
            pdf_path: Path to the PDF file
            output_dir: Directory to save images
            prefix: Filename prefix for output images

        Returns:
            List of output file paths
        """
        output_dir = Path(output_dir)
        output_dir.mkdir(parents=True, exist_ok=True)

        extension = 'png' if self.image_format == 'PNG' else 'jpg'

        images = self.convert(pdf_path)
        output_paths = []

        for i, image_bytes in enumerate(images):
            output_path = output_dir / f"{prefix}_{i+1:03d}.{extension}"
            with open(output_path, 'wb') as f:
                f.write(image_bytes)
            output_paths.append(str(output_path))

        return output_paths


def convert_pdf_to_images(pdf_path: str, dpi: int = 300) -> List[bytes]:
    """
    Convenience function to convert PDF to images.

    Args:
        pdf_path: Path to the PDF file
        dpi: Resolution for rendering

    Returns:
        List of image bytes for each page
    """
    converter = PDFToImageConverter(dpi=dpi)
    return converter.convert(pdf_path)
