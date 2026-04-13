from __future__ import annotations
import re
from typing import Dict, Tuple, List, Optional, Any
from collections import defaultdict

# Modernized regex for chemical formulas
_FORMULA_RE = re.compile(r'([A-Z][a-z]*)(\d*)')

def formula_to_composition(formula: str) -> Dict[str, float]:
    """Parses a chemical formula into a composition dictionary.
    
    Modernized version using type hints and simplified logic.
    Example: "H2O" -> {"H": 2.0, "O": 1.0}
    """
    if not formula:
        return {}
        
    composition = defaultdict(float)
    
    # Handle simple cases first
    matches = _FORMULA_RE.findall(formula)
    if not matches:
        raise ValueError(f"Invalid chemical formula: {formula}")
        
    for symbol, count in matches:
        composition[symbol] += float(count) if count else 1.0
        
    return dict(composition)

def to_reaction(reaction_str: str) -> Tuple[Dict[str, float], Dict[str, float]]:
    """Parses a reaction string into reactant and product dictionaries.
    
    Modernized version using f-strings and type hints.
    Example: "2 H2 + O2 -> 2 H2O"
    """
    if "->" not in reaction_str:
        raise ValueError("Reaction string must contain '->'")
        
    lhs, rhs = reaction_str.split("->")
    
    def parse_side(side_str: str) -> Dict[str, float]:
        parts = [p.strip() for p in side_str.split("+")]
        result = {}
        for part in parts:
            # Match coefficient and formula (e.g., "2 H2O")
            match = re.match(r'^(\d*)\s*(.*)$', part)
            if match:
                coeff_str, formula = match.groups()
                coeff = float(coeff_str) if coeff_str else 1.0
                result[formula] = result.get(formula, 0.0) + coeff
        return result

    return parse_side(lhs), parse_side(rhs)
