from __future__ import annotations
from dataclasses import dataclass
from typing import Dict, List, Tuple, Optional
import numpy as np
from scipy.integrate import solve_ivp
from .rates import RateLaw
from ..reactionsystem import ReactionSystem

@dataclass
class ODESys:
    """ODE system for a reaction system.
    
    Modernized version using solve_ivp with LSODA.
    """
    rsys: ReactionSystem
    rate_laws: List[RateLaw]

    def get_rhs(self):
        """Returns the right-hand side function for solve_ivp."""
        substance_keys = list(self.rsys.substances.keys())
        
        def rhs(t, y):
            concs = dict(zip(substance_keys, y))
            dy = np.zeros(len(y))
            
            for i, rxn in enumerate(self.rsys.rxns):
                rate = self.rate_laws[i](concs)
                
                # Update reactants (decrease)
                for name, coeff in rxn.reactants.items():
                    idx = substance_keys.index(name)
                    dy[idx] -= coeff * rate
                    
                # Update products (increase)
                for name, coeff in rxn.products.items():
                    idx = substance_keys.index(name)
                    dy[idx] += coeff * rate
            return dy
        return rhs

    def solve(self, t_span: Tuple[float, float], y0: Dict[str, float], method: str = 'LSODA', **kwargs):
        """Solves the ODE system using solve_ivp."""
        substance_keys = list(self.rsys.substances.keys())
        y0_array = [y0.get(k, 0.0) for k in substance_keys]
        
        sol = solve_ivp(
            self.get_rhs(),
            t_span,
            y0_array,
            method=method,
            **kwargs
        )
        
        # Format results back into a friendly dictionary
        results = {
            't': sol.t.tolist(),
            'y': {k: sol.y[i].tolist() for i, k in enumerate(substance_keys)},
            'success': sol.success,
            'message': sol.message
        }
        return results
