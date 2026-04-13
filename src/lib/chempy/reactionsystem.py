from __future__ import annotations
from dataclasses import dataclass, field
from typing import List, Dict, Optional, Any, Union, Iterable
from .chemistry import Reaction, Substance

@dataclass
class ReactionSystem:
    """Collection of reactions forming a system (model).
    
    Modernized version using dataclasses, type hints, and f-strings.
    """
    rxns: List[Reaction]
    substances: Dict[str, Substance] = field(default_factory=dict)
    name: Optional[str] = None

    def __post_init__(self):
        if not self.substances and self.rxns:
            self._deduce_substances()

    def _deduce_substances(self):
        """Automatically create substances from reaction keys if not provided."""
        all_keys = set()
        for rxn in self.rxns:
            all_keys.update(rxn.reactants.keys())
            all_keys.update(rxn.products.keys())
        
        for key in sorted(all_keys):
            if key not in self.substances:
                self.substances[key] = Substance.from_formula(key)

    @property
    def ns(self) -> int:
        """Number of substances."""
        return len(self.substances)

    @property
    def nr(self) -> int:
        """Number of reactions."""
        return len(self.rxns)

    def __getitem__(self, key: Union[int, str]) -> Union[Reaction, Substance]:
        if isinstance(key, int):
            return self.rxns[key]
        return self.substances[key]

    def report(self) -> str:
        """Generate a summary report of the reaction system."""
        lines = [f"Reaction System: {self.name or 'Unnamed'}"]
        lines.append(f"Number of substances: {self.ns}")
        lines.append(f"Number of reactions: {self.nr}")
        lines.append("\nReactions:")
        for i, rxn in enumerate(self.rxns):
            lines.append(f"{i+1}: {rxn.string()}")
        return "\n".join(lines)
