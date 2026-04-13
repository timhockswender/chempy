import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: Home,
})

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useAction } from "convex/react";
import { api } from "../../convex/_generated/api";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const examples = {
    basic: `from chempy.chemistry import Substance, Reaction
from chempy.util.parsing import to_reaction

# Create substances
h2o = Substance.from_formula("H2O")
print(f"Substance: {h2o.name}")

# Parse reaction
reactants, products = to_reaction("2 H2 + O2 -> 2 H2O")
rxn = Reaction(reactants, products)
print(f"Parsed Reaction: {rxn.string()}")`,
    kinetics: `from chempy.kinetics.rates import MassAction, Arrhenius
from chempy.chemistry import Reaction

# Define a reaction system for: A + B -> C
reactants = {"A": 1, "B": 1}
products = {"C": 1}

# 1. Standard Mass Action
mass_action = MassAction(rate_constant=0.5, stoichiometry=reactants)
concs = {"A": 2.0, "B": 3.0}
print(f"Mass Action Rate (k=0.5, A=2, B=3): {mass_action(concs)}")

# 2. Temperature dependent Arrhenius
# A=1e13 (frequency factor), Ea=50000 J/mol
arrhenius = Arrhenius(pre_exponential=1e13, activation_energy=50000, stoichiometry=reactants)

t1, t2 = 298.15, 310.15
print(f"Rate at {t1}K: {arrhenius(concs, temperature=t1):.4e}")
print(f"Rate at {t2}K: {arrhenius(concs, temperature=t2):.4e}")
print(f"Q10 factor: {arrhenius(concs, t2)/arrhenius(concs, t1):.2f}")`,
    system: `from chempy.reactionsystem import ReactionSystem
from chempy.chemistry import Reaction

# Define a chain of reactions: A -> B -> C
r1 = Reaction({"A": 1}, {"B": 1}, name="Activation")
r2 = Reaction({"B": 1}, {"C": 1}, name="Decomposition")

rsys = ReactionSystem([r1, r2], name="Consecutive Reactions")

print(rsys.report())
print(f"Substance B detail: {rsys['B']}")`,
    ode: `from chempy.chemistry import Reaction
from chempy.reactionsystem import ReactionSystem
from chempy.kinetics.rates import MassAction
from chempy.kinetics.ode import ODESys

# Brusselator model (simplified)
# A -> X
# 2X + Y -> 3X
# B + X -> Y + D
# X -> E
rsys = ReactionSystem([
    Reaction({'A': 1}, {'X': 1}),
    Reaction({'X': 2, 'Y': 1}, {'X': 3}),
    Reaction({'B': 1, 'X': 1}, {'Y': 1, 'D': 1}),
    Reaction({'X': 1}, {'E': 1})
])

# Define rate laws for each reaction
rate_laws = [
    MassAction(1.0, {'A': 1}),
    MassAction(1.0, {'X': 2, 'Y': 1}),
    MassAction(3.0, {'B': 1, 'X': 1}),
    MassAction(1.0, {'X': 1})
]

odesys = ODESys(rsys, rate_laws)

# Initial concentrations
y0 = {'A': 1.0, 'B': 3.0, 'X': 1.0, 'Y': 1.0, 'D': 0.0, 'E': 0.0}

# Solve from t=0 to t=20
sol = odesys.solve((0, 20), y0)

print(f"Success: {sol['success']}")
print(f"Final X concentration: {sol['y']['X'][-1]:.4f}")
print(f"Final Y concentration: {sol['y']['Y'][-1]:.4f}")`,
    thermo: `from chempy.thermodynamics.expressions import GibbsEqConst, VanTHoff

# 1. Gibbs Equilibrium Constant
# dH/R = 5000 K, dS/R = 15
gibbs = GibbsEqConst(dH_over_R=5000, dS_over_R=15)
T1 = 298.15
K1 = gibbs({'temperature': T1})
print(f"Equilibrium constant at {T1}K: {K1:.4e}")

# 2. Van 't Hoff Equation
# Reference T=298.15, K_ref=K1, dH/R=5000
vth = VanTHoff(dH_over_R=5000, K_ref=K1, T_ref=T1)
T2 = 350.15
K2 = vth({'temperature': T2})
print(f"Equilibrium constant at {T2}K: {K2:.4e}")
print(f"Shift factor: {K2/K1:.2f}")`
  };

  const [code, setCode] = useState(examples.basic);

  const [output, setOutput] = useState<{ stdout: string; stderr: string; success: boolean } | null>(null);
  const [loading, setLoading] = useState(false);
  const runPython = useAction(api.playground.runPython);

  const handleRun = async () => {
    setLoading(true);
    try {
      const result = await runPython({ code });
      setOutput(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 selection:bg-indigo-500/30">
      {/* Header */}
      <div className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-indigo-500 flex items-center justify-center font-bold">⚗</div>
            <span className="font-bold text-xl tracking-tight">ChemPy <span className="text-indigo-400">Lab</span></span>
          </div>
          <div className="flex items-center gap-4">
            <a 
              href="/chempy_modernization.tar.gz" 
              download 
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3 py-1.5 rounded-md font-bold transition-all shadow-lg shadow-emerald-900/20 flex items-center gap-2"
            >
              <span>Download Bundle</span>
              <span className="opacity-70">↓</span>
            </a>
            <div className="text-xs text-slate-400 font-mono flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Python 3.12 Standalone Lib
            </div>
            <a href="https://github.com/bjodah/chempy" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
              Original Repo
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Module Explorer */}
          <div className="lg:col-span-1 space-y-6">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Modernized Modules</h2>
            <div className="space-y-2">
              {[
                { name: 'chempy.chemistry', desc: 'Dataclasses for Substance & Reaction', status: 'Ready' },
                { name: 'chempy.util.parsing', desc: 'Type-hinted formula & reaction parsing', status: 'Ready' },
                { name: 'chempy.reactionsystem', desc: 'Modernized model management', status: 'Ready' },
                { name: 'chempy.kinetics', desc: 'Rate law refactor', status: 'In Progress' },
              ].map((mod) => (
                <div key={mod.name} className="group rounded-xl border border-slate-800 bg-slate-900/50 p-4 hover:border-indigo-500/50 transition-all cursor-default">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="text-sm font-mono text-indigo-400">{mod.name}</h3>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${mod.status === 'Ready' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                      {mod.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">{mod.desc}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-indigo-500/5 border border-indigo-500/20 p-6">
              <h3 className="text-sm font-bold text-indigo-300 mb-2">Automated Quality</h3>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                The library is independent of this UI. We've added <strong>Ruff</strong> linting and <strong>GitHub Actions</strong> workflows in the source tree to maintain modern standards.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="px-2 py-1 rounded bg-slate-900 text-[10px] font-mono border border-slate-800 text-slate-400">.github/workflows/lint.yml</span>
                <span className="px-2 py-1 rounded bg-slate-900 text-[10px] font-mono border border-slate-800 text-slate-400">pyproject.toml</span>
              </div>
            </div>
          </div>

          {/* Playground / Code Editor */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-2xl font-bold">Python Playground</h2>
                <div className="flex gap-2 mt-2">
                  <button 
                    onClick={() => setCode(examples.basic)}
                    className={`text-[10px] px-2 py-1 rounded border ${code === examples.basic ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
                  >
                    Basic Formula
                  </button>
                  <button 
                    onClick={() => setCode(examples.kinetics)}
                    className={`text-[10px] px-2 py-1 rounded border ${code === examples.kinetics ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
                  >
                    Chemical Kinetics
                  </button>
                  <button 
                    onClick={() => setCode(examples.system)}
                    className={`text-[10px] px-2 py-1 rounded border ${code === examples.system ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
                  >
                    Reaction Systems
                  </button>
                  <button 
                    onClick={() => setCode(examples.ode)}
                    className={`text-[10px] px-2 py-1 rounded border ${code === examples.ode ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
                  >
                    ODE Solver (Brusselator)
                  </button>
                  <button 
                    onClick={() => setCode(examples.thermo)}
                    className={`text-[10px] px-2 py-1 rounded border ${code === examples.thermo ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
                  >
                    Thermodynamics
                  </button>
                </div>
              </div>
              <button 
                onClick={handleRun}
                disabled={loading}
                className="bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white px-6 py-2 rounded-lg font-semibold transition-all flex items-center gap-2 shadow-lg shadow-indigo-500/20"
              >
                {loading ? <span className="animate-spin text-lg">↻</span> : <span>Run Snippet</span>}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {/* Editor */}
              <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden shadow-2xl">
                <div className="bg-slate-800 px-4 py-2 text-xs font-mono text-slate-400 flex justify-between">
                  <span>playground.py</span>
                  <span className="text-indigo-400">chempy-modern-v1</span>
                </div>
                <textarea 
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full h-64 p-6 bg-transparent font-mono text-sm focus:outline-none resize-none text-indigo-100"
                  spellCheck={false}
                />
              </div>

              {/* Output */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-2xl">
                <div className="bg-slate-900 px-4 py-2 text-xs font-mono text-slate-400">
                  Output
                </div>
                <div className="p-6 h-48 overflow-y-auto font-mono text-sm">
                  {!output && !loading && <span className="text-slate-600 italic">Click Run Snippet to see output...</span>}
                  {loading && <span className="text-indigo-400 animate-pulse">Running execution on Python 3.12...</span>}
                  {output && (
                    <div className="space-y-2">
                      {output.stdout && <div className="text-emerald-400 whitespace-pre-wrap">{output.stdout}</div>}
                      {output.stderr && <div className="text-rose-400 whitespace-pre-wrap font-bold">{output.stderr}</div>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}
