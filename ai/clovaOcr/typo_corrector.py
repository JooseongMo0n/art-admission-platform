"""
Typo Corrector for OCR results.
Corrects common OCR errors. Designed to be extensible with custom rules.
"""

import re
from typing import Callable, Dict, List, Optional

from .table_reconstructor import Table, TableCell


class TypoCorrector:
    """
    Corrects common OCR typos.

    Designed to be simple initially and extensible as patterns are discovered
    during manual review.
    """

    def __init__(self,
                 corrections: Optional[Dict[str, str]] = None,
                 confidence_threshold: float = 0.7):
        """
        Initialize the typo corrector.

        Args:
            corrections: Dictionary of typo -> correction mappings
            confidence_threshold: Cells below this confidence will be flagged
        """
        self.corrections = corrections or {}
        self.confidence_threshold = confidence_threshold
        self.custom_rules: List[Callable[[str], str]] = []

        # Build regex pattern for faster matching
        self._build_correction_pattern()

    def _build_correction_pattern(self):
        """Build compiled regex pattern for corrections."""
        if self.corrections:
            # Sort by length (longest first) to avoid partial matches
            sorted_keys = sorted(self.corrections.keys(),
                                key=len, reverse=True)
            escaped_keys = [re.escape(k) for k in sorted_keys]
            self.correction_pattern = re.compile('|'.join(escaped_keys))
        else:
            self.correction_pattern = None

    def correct(self, tables: List[Table]) -> List[Table]:
        """
        Apply typo corrections to all tables.

        Args:
            tables: List of Table objects

        Returns:
            Corrected tables
        """
        corrected_tables = []

        for table in tables:
            corrected_table = self._correct_table(table)
            corrected_tables.append(corrected_table)

        return corrected_tables

    def _correct_table(self, table: Table) -> Table:
        """
        Apply corrections to a single table.

        Args:
            table: Table object

        Returns:
            Corrected Table
        """
        if not table.rows:
            return table

        new_rows = []

        for row in table.rows:
            new_row = []
            for cell in row:
                corrected_cell = self._correct_cell(cell)
                new_row.append(corrected_cell)
            new_rows.append(new_row)

        return Table(
            rows=new_rows,
            num_rows=table.num_rows,
            num_cols=table.num_cols,
            average_confidence=table.average_confidence
        )

    def _correct_cell(self, cell: TableCell) -> TableCell:
        """
        Apply corrections to a single cell.

        Args:
            cell: TableCell object

        Returns:
            Corrected TableCell
        """
        if not cell.text or cell.is_merged_placeholder:
            return cell

        original_text = cell.text
        corrected_text = original_text

        # Apply dictionary-based corrections
        corrected_text = self._apply_dictionary_corrections(corrected_text)

        # Apply custom rules
        for rule in self.custom_rules:
            corrected_text = rule(corrected_text)

        # Apply basic numeric corrections
        corrected_text = self._correct_numeric(corrected_text)

        was_corrected = corrected_text != original_text

        return TableCell(
            text=corrected_text,
            confidence=cell.confidence,
            row_span=cell.row_span,
            col_span=cell.col_span,
            is_merged=cell.is_merged,
            is_merged_placeholder=cell.is_merged_placeholder,
            original_text=original_text if was_corrected else None
        )

    def _apply_dictionary_corrections(self, text: str) -> str:
        """
        Apply dictionary-based corrections.

        Args:
            text: Original text

        Returns:
            Corrected text
        """
        if not self.correction_pattern:
            return text

        def replace_match(match):
            return self.corrections.get(match.group(0), match.group(0))

        return self.correction_pattern.sub(replace_match, text)

    def _correct_numeric(self, text: str) -> str:
        """
        Correct common OCR errors in numeric fields.

        Args:
            text: Original text

        Returns:
            Corrected text
        """
        # Only apply to strings that look like they should be numbers
        if self._looks_like_number(text):
            text = text.replace('O', '0')
            text = text.replace('o', '0')
            text = text.replace('l', '1')
            text = text.replace('I', '1')
            text = text.replace('|', '1')

        return text

    def _looks_like_number(self, text: str) -> bool:
        """
        Check if text appears to be a number.

        Args:
            text: Text to check

        Returns:
            True if text looks like a number
        """
        if not text:
            return False

        # Remove common number-like characters
        cleaned = text.replace('.', '').replace(',', '').replace('-', '')
        cleaned = cleaned.replace('O', '0').replace('o', '0')
        cleaned = cleaned.replace('l', '1').replace('I', '1')

        # Check if mostly digits
        digit_count = sum(1 for c in cleaned if c.isdigit())

        return len(cleaned) > 0 and digit_count / len(cleaned) > 0.7

    def add_correction(self, typo: str, correction: str):
        """
        Add a new correction mapping.

        Args:
            typo: The typo to correct
            correction: The correct text
        """
        self.corrections[typo] = correction
        self._build_correction_pattern()

    def add_corrections(self, corrections: Dict[str, str]):
        """
        Add multiple correction mappings.

        Args:
            corrections: Dictionary of typo -> correction mappings
        """
        self.corrections.update(corrections)
        self._build_correction_pattern()

    def add_rule(self, rule: Callable[[str], str]):
        """
        Add a custom correction rule function.

        Args:
            rule: Function that takes text and returns corrected text

        Example:
            corrector.add_rule(lambda t: t.replace('홍대', '홍익대학교'))
        """
        self.custom_rules.append(rule)

    def get_low_confidence_cells(self, table: Table) -> List[Dict]:
        """
        Get cells with confidence below threshold.
        Useful for identifying cells that need manual review.

        Args:
            table: Table object

        Returns:
            List of cell info dictionaries
        """
        low_confidence = []

        for r, row in enumerate(table.rows):
            for c, cell in enumerate(row):
                if (cell.confidence > 0 and
                    cell.confidence < self.confidence_threshold and
                    not cell.is_merged_placeholder):
                    low_confidence.append({
                        'row': r,
                        'col': c,
                        'text': cell.text,
                        'confidence': cell.confidence
                    })

        return low_confidence

    def get_corrected_cells(self, table: Table) -> List[Dict]:
        """
        Get cells that were corrected.

        Args:
            table: Table object

        Returns:
            List of cell info dictionaries with original and corrected text
        """
        corrected = []

        for r, row in enumerate(table.rows):
            for c, cell in enumerate(row):
                if cell.original_text and cell.original_text != cell.text:
                    corrected.append({
                        'row': r,
                        'col': c,
                        'original': cell.original_text,
                        'corrected': cell.text,
                        'confidence': cell.confidence
                    })

        return corrected
