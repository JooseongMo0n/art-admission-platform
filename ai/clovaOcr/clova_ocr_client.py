"""
Naver Clova OCR API Client.
Handles communication with Naver Clova General OCR API.
"""

import base64
import json
import time
import uuid
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional

import requests


@dataclass
class BoundingBox:
    """Bounding box coordinates."""
    x: float
    y: float
    width: float
    height: float

    @classmethod
    def from_vertices(cls, vertices: List[Dict[str, float]]) -> 'BoundingBox':
        """Create BoundingBox from vertex list."""
        if not vertices:
            return cls(0, 0, 0, 0)

        x_coords = [v.get('x', 0) for v in vertices]
        y_coords = [v.get('y', 0) for v in vertices]

        min_x, max_x = min(x_coords), max(x_coords)
        min_y, max_y = min(y_coords), max(y_coords)

        return cls(
            x=min_x,
            y=min_y,
            width=max_x - min_x,
            height=max_y - min_y
        )


@dataclass
class OCRField:
    """Single OCR detected field."""
    text: str
    confidence: float
    bounding_box: BoundingBox
    line_break: bool = False


@dataclass
class OCRCell:
    """Table cell from OCR result."""
    text: str
    row_index: int
    column_index: int
    row_span: int = 1
    column_span: int = 1
    confidence: float = 0.0
    bounding_box: Optional[BoundingBox] = None


@dataclass
class OCRTable:
    """Table structure from OCR result."""
    cells: List[OCRCell] = field(default_factory=list)
    bounding_box: Optional[BoundingBox] = None


@dataclass
class OCRResult:
    """Complete OCR result for an image."""
    success: bool
    fields: List[OCRField] = field(default_factory=list)
    tables: List[OCRTable] = field(default_factory=list)
    raw_response: Optional[Dict] = None
    error_message: Optional[str] = None


class ClovaOCRClient:
    """Client for Naver Clova General OCR API."""

    def __init__(self, api_url: str, secret_key: str,
                 timeout: int = 60, max_retries: int = 3):
        """
        Initialize the Clova OCR client.

        Args:
            api_url: Clova OCR API endpoint URL
            secret_key: API secret key
            timeout: Request timeout in seconds
            max_retries: Maximum number of retry attempts
        """
        self.api_url = api_url
        self.secret_key = secret_key
        self.timeout = timeout
        self.max_retries = max_retries

    def recognize(self, image_bytes: bytes,
                  image_format: str = 'png') -> OCRResult:
        """
        Send image to Clova OCR and get recognition result.

        Args:
            image_bytes: Image data as bytes
            image_format: Image format ('png', 'jpg', 'jpeg', 'pdf')

        Returns:
            OCRResult containing detected text and tables
        """
        headers = {
            'X-OCR-SECRET': self.secret_key,
            'Content-Type': 'application/json'
        }

        # Encode image to base64
        image_base64 = base64.b64encode(image_bytes).decode('utf-8')

        # Build request payload
        payload = {
            'version': 'V2',
            'requestId': str(uuid.uuid4()),
            'timestamp': int(time.time() * 1000),
            'lang': 'ko',
            'images': [
                {
                    'format': image_format.lower(),
                    'name': 'image',
                    'data': image_base64
                }
            ],
            'enableTableDetection': True
        }

        # Make request with retry
        last_error = None
        for attempt in range(self.max_retries):
            try:
                response = requests.post(
                    self.api_url,
                    headers=headers,
                    json=payload,
                    timeout=self.timeout
                )

                if response.status_code == 200:
                    return self._parse_response(response.json())
                elif response.status_code == 429:
                    # Rate limited, wait and retry
                    wait_time = 2 ** attempt
                    time.sleep(wait_time)
                    continue
                else:
                    last_error = f"API error: {response.status_code} - {response.text}"

            except requests.exceptions.Timeout:
                last_error = "Request timeout"
            except requests.exceptions.RequestException as e:
                last_error = f"Request failed: {str(e)}"

            # Wait before retry
            if attempt < self.max_retries - 1:
                time.sleep(1)

        return OCRResult(
            success=False,
            error_message=last_error or "Unknown error"
        )

    def recognize_file(self, image_path: str) -> OCRResult:
        """
        Recognize text from an image file.

        Args:
            image_path: Path to the image file

        Returns:
            OCRResult containing detected text and tables
        """
        import os

        if not os.path.exists(image_path):
            return OCRResult(
                success=False,
                error_message=f"File not found: {image_path}"
            )

        # Determine format from extension
        ext = os.path.splitext(image_path)[1].lower()
        format_map = {
            '.png': 'png',
            '.jpg': 'jpg',
            '.jpeg': 'jpeg',
            '.pdf': 'pdf'
        }
        image_format = format_map.get(ext, 'png')

        with open(image_path, 'rb') as f:
            image_bytes = f.read()

        return self.recognize(image_bytes, image_format)

    def _parse_response(self, response: Dict[str, Any]) -> OCRResult:
        """
        Parse Clova OCR API response.

        Args:
            response: Raw API response

        Returns:
            Parsed OCRResult
        """
        try:
            images = response.get('images', [])
            if not images:
                return OCRResult(
                    success=False,
                    error_message="No images in response",
                    raw_response=response
                )

            image_result = images[0]
            infer_result = image_result.get('inferResult', '')

            if infer_result != 'SUCCESS':
                return OCRResult(
                    success=False,
                    error_message=f"OCR inference failed: {infer_result}",
                    raw_response=response
                )

            # Parse fields
            fields = []
            for field_data in image_result.get('fields', []):
                bounding_poly = field_data.get('boundingPoly', {})
                vertices = bounding_poly.get('vertices', [])

                fields.append(OCRField(
                    text=field_data.get('inferText', ''),
                    confidence=field_data.get('inferConfidence', 0.0),
                    bounding_box=BoundingBox.from_vertices(vertices),
                    line_break=field_data.get('lineBreak', False)
                ))

            # Parse tables
            tables = []
            for table_data in image_result.get('tables', []):
                cells = []
                for cell_data in table_data.get('cells', []):
                    # Extract cell text from cellTextLines
                    cell_text = self._extract_cell_text(cell_data)
                    cell_confidence = self._extract_cell_confidence(cell_data)

                    bounding_poly = cell_data.get('boundingPoly', {})
                    vertices = bounding_poly.get('vertices', [])

                    cells.append(OCRCell(
                        text=cell_text,
                        row_index=cell_data.get('rowIndex', 0),
                        column_index=cell_data.get('columnIndex', 0),
                        row_span=cell_data.get('rowSpan', 1),
                        column_span=cell_data.get('columnSpan', 1),
                        confidence=cell_confidence,
                        bounding_box=BoundingBox.from_vertices(vertices)
                    ))

                tables.append(OCRTable(cells=cells))

            return OCRResult(
                success=True,
                fields=fields,
                tables=tables,
                raw_response=response
            )

        except Exception as e:
            return OCRResult(
                success=False,
                error_message=f"Failed to parse response: {str(e)}",
                raw_response=response
            )

    def _extract_cell_text(self, cell_data: Dict) -> str:
        """Extract text content from cell data."""
        text_parts = []

        for text_line in cell_data.get('cellTextLines', []):
            line_parts = []
            for word in text_line.get('cellWords', []):
                line_parts.append(word.get('inferText', ''))
            text_parts.append(' '.join(line_parts))

        return '\n'.join(text_parts)

    def _extract_cell_confidence(self, cell_data: Dict) -> float:
        """Calculate average confidence for cell."""
        confidences = []

        for text_line in cell_data.get('cellTextLines', []):
            for word in text_line.get('cellWords', []):
                conf = word.get('inferConfidence', 0.0)
                if conf > 0:
                    confidences.append(conf)

        if confidences:
            return sum(confidences) / len(confidences)
        return 0.0
