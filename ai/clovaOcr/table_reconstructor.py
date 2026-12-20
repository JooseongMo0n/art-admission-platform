"""
Table Reconstructor for OCR results.
Builds structured table grids from OCR cell data.
"""

from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional

from .clova_ocr_client import OCRCell, OCRResult, OCRTable


@dataclass
class TableCell:
    """Reconstructed table cell."""
    text: str
    confidence: float
    row_span: int = 1
    col_span: int = 1
    is_merged: bool = False
    is_merged_placeholder: bool = False
    original_text: Optional[str] = None


@dataclass
class Table:
    """Reconstructed table structure."""
    rows: List[List[TableCell]] = field(default_factory=list)
    num_rows: int = 0
    num_cols: int = 0
    average_confidence: float = 0.0


class TableReconstructor:
    """Reconstructs table structure from OCR results."""

    def reconstruct(self, ocr_result: OCRResult) -> List[Table]:
        """
        Reconstruct tables from OCR result.

        Args:
            ocr_result: OCR result containing detected tables

        Returns:
            List of reconstructed Table objects
        """
        tables = []

        for ocr_table in ocr_result.tables:
            table = self._build_table_from_cells(ocr_table.cells)
            if table.num_rows > 0 and table.num_cols > 0:
                tables.append(table)

        return tables

    def _build_table_from_cells(self, cells: List[OCRCell]) -> Table:
        """
        Build a 2D table grid from OCR cells.

        Args:
            cells: List of OCR cells with row/column indices

        Returns:
            Reconstructed Table object
        """
        if not cells:
            return Table()

        # Find grid dimensions
        max_row = 0
        max_col = 0

        for cell in cells:
            end_row = cell.row_index + cell.row_span
            end_col = cell.column_index + cell.column_span
            max_row = max(max_row, end_row)
            max_col = max(max_col, end_col)

        # Initialize empty grid
        grid: List[List[Optional[TableCell]]] = [
            [None for _ in range(max_col)]
            for _ in range(max_row)
        ]

        # Track which cells are occupied by merged cells
        occupied = [[False] * max_col for _ in range(max_row)]

        # Fill grid with cells
        confidence_sum = 0.0
        confidence_count = 0

        for cell in cells:
            row_start = cell.row_index
            col_start = cell.column_index
            row_end = row_start + cell.row_span
            col_end = col_start + cell.column_span

            is_merged = cell.row_span > 1 or cell.column_span > 1

            # Place main cell content
            main_cell = TableCell(
                text=cell.text.strip(),
                confidence=cell.confidence,
                row_span=cell.row_span,
                col_span=cell.column_span,
                is_merged=is_merged
            )

            grid[row_start][col_start] = main_cell
            occupied[row_start][col_start] = True

            if cell.confidence > 0:
                confidence_sum += cell.confidence
                confidence_count += 1

            # Mark merged cell placeholders
            for r in range(row_start, row_end):
                for c in range(col_start, col_end):
                    if r == row_start and c == col_start:
                        continue
                    if r < max_row and c < max_col:
                        grid[r][c] = TableCell(
                            text='',
                            confidence=cell.confidence,
                            is_merged_placeholder=True
                        )
                        occupied[r][c] = True

        # Fill remaining empty cells
        for r in range(max_row):
            for c in range(max_col):
                if grid[r][c] is None:
                    grid[r][c] = TableCell(text='', confidence=0.0)

        # Convert to proper list
        rows = [[cell for cell in row] for row in grid]

        # Calculate average confidence
        avg_confidence = confidence_sum / confidence_count if confidence_count > 0 else 0.0

        return Table(
            rows=rows,
            num_rows=max_row,
            num_cols=max_col,
            average_confidence=avg_confidence
        )

    def to_simple_grid(self, table: Table) -> List[List[str]]:
        """
        Convert Table to simple string grid.

        Args:
            table: Table object

        Returns:
            2D list of strings
        """
        return [
            [cell.text for cell in row]
            for row in table.rows
        ]

    def to_dict(self, table: Table) -> Dict[str, Any]:
        """
        Convert Table to dictionary for JSON serialization.

        Args:
            table: Table object

        Returns:
            Dictionary representation
        """
        rows_data = []

        for row in table.rows:
            row_data = []
            for cell in row:
                cell_dict = {
                    'text': cell.text,
                    'confidence': round(cell.confidence, 4),
                    'rowSpan': cell.row_span,
                    'colSpan': cell.col_span,
                    'isMerged': cell.is_merged,
                }

                if cell.is_merged_placeholder:
                    cell_dict['isMergedPlaceholder'] = True

                if cell.original_text and cell.original_text != cell.text:
                    cell_dict['originalText'] = cell.original_text
                    cell_dict['corrected'] = True

                row_data.append(cell_dict)
            rows_data.append(row_data)

        return {
            'rows': rows_data,
            'numRows': table.num_rows,
            'numCols': table.num_cols,
            'averageConfidence': round(table.average_confidence, 4)
        }

    def tables_to_dict(self, tables: List[Table]) -> List[Dict[str, Any]]:
        """
        Convert list of Tables to list of dictionaries.

        Args:
            tables: List of Table objects

        Returns:
            List of dictionary representations
        """
        return [
            {
                'tableIndex': i,
                **self.to_dict(table)
            }
            for i, table in enumerate(tables)
        ]
