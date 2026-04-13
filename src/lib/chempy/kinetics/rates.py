from __future__ import annotations
from dataclasses import dataclass, field
from typing import Dict, Optional, Any, Callable, List
import math

@dataclass
class RateLaw:
    """Base class for rate laws."""
    def __call__(self, concentrations: Dict[str, float], temperature: float = 298.15) -> float:
        raise NotImplementedError

@dataclass
class MassAction(RateLaw):
    """Mass action kinetics: rate = k * prod(c_i^n_i)"""
    rate_constant: float
    stoichiometry: Dict[str, float]

    def __call__(self, concentrations: Dict[str, float], temperature: float = 298.15) -> float:
        rate = self.rate_constant
        for name, coeff in self.stoichiometry.items():
            rate *= concentrations.get(name, 0.0) ** coeff
        return rate

@dataclass
class Arrhenius(RateLaw):
    """Arrhenius equation: k = A * exp(-Ea / (R * T))"""
    pre_exponential: float
    activation_energy: float
    stoichiometry: Dict[str, float]
    R: float = 8.31446261815324  # J/(mol*K)

    def rate_constant(self, temperature: float) -> float:
        return self.pre_exponential * math.exp(-self.activation_energy / (self.R * temperature))

    def __call__(self, concentrations: Dict[str, float], temperature: float = 298.15) -> float:
        rate = self.rate_constant(temperature)
        for name, coeff in self.stoichiometry.items():
            rate *= concentrations.get(name, 0.0) ** coeff
        return rate

@dataclass
class CustomRate(RateLaw):
    """A rate law defined by a custom callback."""
    callback: Callable[[Dict[str, float], float], float]

    def __call__(self, concentrations: Dict[str, float], temperature: float = 298.15) -> float:
        return self.callback(concentrations, temperature)
