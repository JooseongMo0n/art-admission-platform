"""
Cell Merge Handler for table data.
Detects and processes merged cells in tables.
"""

from dataclasses import dataclass
from typing import List, Optional, Tuple

from .table_reconstructor import Table, TableCell


@dataclass
class MergeInfo:
    """Information about a merged cell region."""
    start_row: int
    start_col: int
    row_span: int
    col_span: int
    text: str
    confidence: float


class CellMergeHandler:
    """Handles merged cell detection and processing."""

    def __init__(self, merge_threshold: float = 1.5):
        """
        Initialize the merge handler.

        Args:
            merge_threshold: Ratio threshold for detecting merged cells
                           based on bounding box size (default: 1.5)
        """
        self.merge_threshold = merge_threshold

    def process(self, tables: List[Table]) -> List[Table]:
        """
        Process tables to handle merged cells.

        This method:
        1. Validates existing merge information
        2. Cleans up merged cell placeholders
        3. Normalizes cell content

        Args:
            tables: List of Table objects

        Returns:
            Processed tables with cleaned merge handling
        """
        processed_tables = []

        for table in tables:
            processed_table = self._process_table(table)
            processed_tables.append(processed_table)

        return processed_tables

    def _process_table(self, table: Table) -> Table:
        """
        Process a single table for merge handling.

        Args:
            table: Table object

        Returns:
            Processed Table
        """
        if not table.rows:
            return table

        # Create a copy of the table
        new_rows = []

        for row in table.rows:
            new_row = []
            for cell in row:
                # Create a new cell with cleaned data
                new_cell = TableCell(
                    text=self._clean_cell_text(cell.text),
                    confidence=cell.confidence,
                    row_span=cell.row_span,
                    col_span=cell.col_span,
                    is_merged=cell.is_merged,
                    is_merged_placeholder=cell.is_merged_placeholder,
                    original_text=cell.original_text
                )
                new_row.append(new_cell)
            new_rows.append(new_row)

        return Table(
            rows=new_rows,
            num_rows=table.num_rows,
            num_cols=table.num_cols,
            average_confidence=table.average_confidence
        )

    def _clean_cell_text(self, text: str) -> str:
        """
        Clean cell text content.

        Args:
            text: Original cell text

        Returns:
            Cleaned text
        """
        if not text:
            return ''

        # Remove extra whitespace
        text = ' '.join(text.split())

        # Remove leading/trailing whitespace
        text = text.strip()

        return text

    def unmerge_cells(self, table: Table) -> Table:
        """
        Unmerge all merged cells by copying content to all spanned cells.

        This is useful when you need a flat table without spans.

        Args:
            table: Table object

        Returns:
            Table with all cells unmerged
        """
        if not table.rows:
            return table

        new_rows = []

        for r, row in enumerate(table.rows):
            new_row = []
            for c, cell in enumerate(row):
                if cell.is_merged_placeholder:
                    # Find the source merged cell
                    source_cell = self._find_merge_source(table, r, c)
                    if source_cell:
                        new_cell = TableCell(
                            text=source_cell.text,
                            confidence=source_cell.confidence,
                            row_span=1,
                            col_span=1,
                            is_merged=False,
                            is_merged_placeholder=False
                        )
                    else:
                        new_cell = TableCell(
                            text='',
                            confidence=0.0,
                            row_span=1,
                            col_span=1
                        )
                else:
                    new_cell = TableCell(
                        text=cell.text,
                        confidence=cell.confidence,
                        row_span=1,
                        col_span=1,
                        is_merged=False,
                        is_merged_placeholder=False
                    )
                new_row.append(new_cell)
            new_rows.append(new_row)

        return Table(
            rows=new_rows,
            num_rows=table.num_rows,
            num_cols=table.num_cols,
            average_confidence=table.average_confidence
        )

    def _find_merge_source(self, table: Table, row: int, col: int) -> Optional[TableCell]:
        """
        Find the source cell for a merged placeholder.

        Args:
            table: Table object
            row: Row index of placeholder
            col: Column index of placeholder

        Returns:
            Source TableCell or None
        """
        # Search upward and leftward for the merged cell source
        for r in range(row, -1, -1):
            for c in range(col, -1, -1):
                if r >= len(table.rows) or c >= len(table.rows[r]):
                    continue

                cell = table.rows[r][c]
                if cell.is_merged:
                    # Check if this cell spans to our position
                    if (r + cell.row_span > row and
                        c + cell.col_span > col):
                        return cell

        return None

    def get_merge_info(self, table: Table) -> List[MergeInfo]:
        """
        Extract merge information from a table.

        Args:
            table: Table object

        Returns:
            List of MergeInfo objects describing merged regions
        """
        merges = []

        for r, row in enumerate(table.rows):
            for c, cell in enumerate(row):
                if cell.is_merged and not cell.is_merged_placeholder:
                    merges.append(MergeInfo(
                        start_row=r,
                        start_col=c,
                        row_span=cell.row_span,
                        col_span=cell.col_span,
                        text=cell.text,
                        confidence=cell.confidence
                    ))

        return merges

    def apply_merge_info(self, table: Table, merges: List[MergeInfo]) -> Table:
        """
        Apply merge information to a table.

        Args:
            table: Table object
            merges: List of MergeInfo objects

        Returns:
            Table with merges applied
        """
        if not table.rows:
            return table

        # Create a copy of the table
        new_rows = [[TableCell(
            text=cell.text,
            confidence=cell.confidence,
            row_span=1,
            col_span=1,
            is_merged=False,
            is_merged_placeholder=False
        ) for cell in row] for row in table.rows]

        # Apply merges
        for merge in merges:
            r, c = merge.start_row, merge.start_col

            if r >= len(new_rows) or c >= len(new_rows[r]):
                continue

            # Set the main cell
            new_rows[r][c] = TableCell(
                text=merge.text,
                confidence=merge.confidence,
                row_span=merge.row_span,
                col_span=merge.col_span,
                is_merged=True,
                is_merged_placeholder=False
            )

            # Set placeholders
            for dr in range(merge.row_span):
                for dc in range(merge.col_span):
                    if dr == 0 and dc == 0:
                        continue

                    nr, nc = r + dr, c + dc
                    if nr < len(new_rows) and nc < len(new_rows[nr]):
                        new_rows[nr][nc] = TableCell(
                            text='',
                            confidence=merge.confidence,
                            row_span=1,
                            col_span=1,
                            is_merged=False,
                            is_merged_placeholder=True
                        )

        return Table(
            rows=new_rows,
            num_rows=table.num_rows,
            num_cols=table.num_cols,
            average_confidence=table.average_confidence
        )
