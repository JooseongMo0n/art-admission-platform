"""
OCR Engine - Main orchestrator for the Clova OCR pipeline.
Coordinates PDF conversion, OCR, table reconstruction, and post-processing.
"""

import json
import os
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional

from .pdf_to_image import PDFToImageConverter
from .clova_ocr_client import ClovaOCRClient, OCRResult
from .table_reconstructor import Table, TableReconstructor
from .cell_merge_handler import CellMergeHandler
from .typo_corrector import TypoCorrector


class OCREngine:
    """
    Main OCR engine that orchestrates the entire extraction pipeline.

    Pipeline:
    1. PDF → Images (per page)
    2. Images → Clova OCR API
    3. OCR Results → Table Reconstruction
    4. Tables → Cell Merge Handling
    5. Tables → Typo Correction (optional)
    6. Output → JSON
    """

    def __init__(self,
                 api_url: str,
                 secret_key: str,
                 dpi: int = 300,
                 enable_typo_correction: bool = False):
        """
        Initialize the OCR engine.

        Args:
            api_url: Naver Clova OCR API URL
            secret_key: API secret key
            dpi: DPI for PDF to image conversion (default: 300)
            enable_typo_correction: Whether to apply typo correction
        """
        self.pdf_converter = PDFToImageConverter(dpi=dpi)
        self.ocr_client = ClovaOCRClient(api_url, secret_key)
        self.table_reconstructor = TableReconstructor()
        self.merge_handler = CellMergeHandler()
        self.typo_corrector = TypoCorrector()
        self.enable_typo_correction = enable_typo_correction

    def process_pdf(self, pdf_path: str,
                    pages: Optional[List[int]] = None) -> Dict[str, Any]:
        """
        Process a PDF file and extract table data.

        Args:
            pdf_path: Path to the PDF file
            pages: Optional list of page numbers to process (0-indexed).
                   If None, processes all pages.

        Returns:
            Dictionary containing extracted data and metadata
        """
        pdf_path = Path(pdf_path)
        if not pdf_path.exists():
            raise FileNotFoundError(f"PDF file not found: {pdf_path}")

        # Get total page count
        total_pages = self.pdf_converter.get_page_count(str(pdf_path))

        # Determine which pages to process
        if pages is None:
            pages_to_process = list(range(total_pages))
        else:
            pages_to_process = [p for p in pages if 0 <= p < total_pages]

        # Process each page
        pages_data = []
        quality_stats = {
            'total_tables': 0,
            'total_cells': 0,
            'low_confidence_cells': 0,
            'corrected_cells': 0,
            'failed_pages': []
        }

        for page_num in pages_to_process:
            page_result = self._process_page(str(pdf_path), page_num)

            if page_result['success']:
                pages_data.append(page_result['data'])
                quality_stats['total_tables'] += page_result['stats']['tables']
                quality_stats['total_cells'] += page_result['stats']['cells']
                quality_stats['low_confidence_cells'] += page_result['stats']['low_confidence']
                quality_stats['corrected_cells'] += page_result['stats']['corrected']
            else:
                quality_stats['failed_pages'].append({
                    'page': page_num + 1,
                    'error': page_result['error']
                })

        # Build output
        return {
            'version': '1.0',
            'extractedAt': datetime.utcnow().isoformat() + 'Z',
            'source': {
                'filename': pdf_path.name,
                'totalPages': total_pages,
                'processedPages': len(pages_to_process)
            },
            'pages': pages_data,
            'quality': quality_stats
        }

    def process_page(self, pdf_path: str, page_num: int) -> Dict[str, Any]:
        """
        Process a single page of a PDF.

        Args:
            pdf_path: Path to the PDF file
            page_num: Page number (0-indexed)

        Returns:
            Dictionary containing page data
        """
        result = self._process_page(pdf_path, page_num)

        if result['success']:
            return result['data']
        else:
            return {
                'pageNumber': page_num + 1,
                'error': result['error'],
                'tables': []
            }

    def _process_page(self, pdf_path: str, page_num: int) -> Dict[str, Any]:
        """
        Internal method to process a single page.

        Args:
            pdf_path: Path to the PDF file
            page_num: Page number (0-indexed)

        Returns:
            Dictionary with success status, data, and stats
        """
        try:
            # Convert page to image
            image_bytes = self.pdf_converter.convert_page(pdf_path, page_num)

            # Send to OCR
            ocr_result = self.ocr_client.recognize(image_bytes, 'png')

            if not ocr_result.success:
                return {
                    'success': False,
                    'error': ocr_result.error_message
                }

            # Reconstruct tables
            tables = self.table_reconstructor.reconstruct(ocr_result)

            # Handle merged cells
            tables = self.merge_handler.process(tables)

            # Track stats before correction
            stats = {
                'tables': len(tables),
                'cells': sum(t.num_rows * t.num_cols for t in tables),
                'low_confidence': 0,
                'corrected': 0
            }

            # Count low confidence cells
            for table in tables:
                low_conf = self.typo_corrector.get_low_confidence_cells(table)
                stats['low_confidence'] += len(low_conf)

            # Apply typo correction if enabled
            if self.enable_typo_correction:
                tables = self.typo_corrector.correct(tables)

                # Count corrected cells
                for table in tables:
                    corrected = self.typo_corrector.get_corrected_cells(table)
                    stats['corrected'] += len(corrected)

            # Convert to dict format
            tables_data = self.table_reconstructor.tables_to_dict(tables)

            return {
                'success': True,
                'data': {
                    'pageNumber': page_num + 1,
                    'tables': tables_data
                },
                'stats': stats
            }

        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }

    def process_image(self, image_path: str) -> Dict[str, Any]:
        """
        Process a single image file directly.

        Args:
            image_path: Path to the image file

        Returns:
            Dictionary containing extracted data
        """
        image_path = Path(image_path)
        if not image_path.exists():
            raise FileNotFoundError(f"Image file not found: {image_path}")

        # Read image
        with open(image_path, 'rb') as f:
            image_bytes = f.read()

        # Determine format
        ext = image_path.suffix.lower()
        format_map = {'.png': 'png', '.jpg': 'jpg', '.jpeg': 'jpeg'}
        image_format = format_map.get(ext, 'png')

        # Send to OCR
        ocr_result = self.ocr_client.recognize(image_bytes, image_format)

        if not ocr_result.success:
            return {
                'success': False,
                'error': ocr_result.error_message,
                'tables': []
            }

        # Process result
        tables = self.table_reconstructor.reconstruct(ocr_result)
        tables = self.merge_handler.process(tables)

        if self.enable_typo_correction:
            tables = self.typo_corrector.correct(tables)

        return {
            'success': True,
            'source': {
                'filename': image_path.name
            },
            'tables': self.table_reconstructor.tables_to_dict(tables)
        }

    def save_result(self, result: Dict[str, Any], output_path: str,
                    indent: int = 2):
        """
        Save extraction result to JSON file.

        Args:
            result: Extraction result dictionary
            output_path: Output file path
            indent: JSON indentation (default: 2)
        """
        output_path = Path(output_path)
        output_path.parent.mkdir(parents=True, exist_ok=True)

        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(result, f, ensure_ascii=False, indent=indent)

    def add_correction(self, typo: str, correction: str):
        """
        Add a typo correction rule.

        Args:
            typo: The typo to correct
            correction: The correct text
        """
        self.typo_corrector.add_correction(typo, correction)

    def add_corrections(self, corrections: Dict[str, str]):
        """
        Add multiple typo correction rules.

        Args:
            corrections: Dictionary of typo -> correction mappings
        """
        self.typo_corrector.add_corrections(corrections)


def create_engine_from_env() -> OCREngine:
    """
    Create OCREngine from environment variables.

    Required environment variables:
    - NAVER_CLOVA_OCR_API_URL
    - NAVER_CLOVA_OCR_SECRET_KEY

    Returns:
        Configured OCREngine instance
    """
    from dotenv import load_dotenv
    load_dotenv()

    api_url = os.getenv('NAVER_CLOVA_OCR_API_URL')
    secret_key = os.getenv('NAVER_CLOVA_OCR_SECRET_KEY')

    if not api_url or not secret_key:
        raise ValueError(
            "Missing environment variables. "
            "Please set NAVER_CLOVA_OCR_API_URL and NAVER_CLOVA_OCR_SECRET_KEY"
        )

    return OCREngine(api_url, secret_key)
