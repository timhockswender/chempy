from __future__ import annotations
from dataclasses import dataclass
from typing import Dict, Any, Optional
import math

@dataclass
class ThermodynamicExpression:
    """Base class for thermodynamic expressions."""
    def __call__(self, variables: Dict[str, Any], backend=math) -> float:
        raise NotImplementedError

@dataclass
class GibbsEqConst(ThermodynamicExpression):
    """Calculates equilibrium constant from enthalpy and entropy.
    
    K = exp(dS/R - dH/(R*T))
    """
    dH_over_R: float
    dS_over_R: float

    def __call__(self, variables: Dict[str, Any], backend=math) -> float:
        T = variables.get('temperature', 298.15)
        return backend.exp(self.dS_over_R - self.dH_over_R / T)

@dataclass
class VanTHoff(ThermodynamicExpression):
    """Van 't Hoff equation for temperature dependence of equilibrium constant."""
    dH_over_R: float
    K_ref: float
    T_ref: float

    def __call__(self, variables: Dict[str, Any], backend=math) -> float:
        T = variables.get('temperature', 298.15)
        return self.K_ref * backend.exp(-self.dH_over_R * (1/T - 1/self.T_ref))
