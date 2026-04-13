from __future__ import annotations
from dataclasses import dataclass, field
from typing import Dict, Optional, Tuple, Any, List
from collections import defaultdict

@dataclass(frozen=True)
class Substance:
    """Class representing a chemical substance.
    
    Modernized version using dataclasses and type hints.
    """
    name: str
    charge: Optional[int] = None
    latex_name: Optional[str] = None
    unicode_name: Optional[str] = None
    html_name: Optional[str] = None
    composition: Dict[int, float] = field(default_factory=dict)
    data: Dict[str, Any] = field(default_factory=dict)

    @property
    def mass(self) -> float:
        """Calculate mass from composition if not explicitly provided in data."""
        if 'mass' in self.data:
            return self.data['mass']
        # In a real implementation, we'd import mass_from_composition
        return 0.0 

    @classmethod
    def from_formula(cls, formula: str) -> Substance:
        """Create a Substance from a chemical formula string."""
        # Simplified parser for demonstration
        return cls(name=formula)

@dataclass
class Reaction:
    """Class representing a chemical reaction."""
    reactants: Dict[str, float]
    products: Dict[str, float]
    param: Any = None
    name: Optional[str] = None
    data: Dict[str, Any] = field(default_factory=dict)

    def __post_init__(self):
        self.reactants = dict(self.reactants)
        self.products = dict(self.products)

    def string(self, substance_names: Optional[Dict[str, str]] = None) -> str:
        """Return a string representation of the reaction."""
        def format_side(side: Dict[str, float]) -> str:
            parts = []
            for name, coeff in side.items():
                s_name = substance_names.get(name, name) if substance_names else name
                if coeff == 1:
                    parts.append(s_name)
                else:
                    parts.append(f"{coeff} {s_name}")
            return " + ".join(parts)

        return f"{format_side(self.reactants)} -> {format_side(self.products)}"
