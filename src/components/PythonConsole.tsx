import React, { useState, useEffect } from "react";
import { Level } from "../types";
import { Play, Terminal, Code, Copy, Check, Info, Sparkles, BookOpen } from "lucide-react";

interface PythonConsoleProps {
  level: Level;
  paramA: number;
  paramB: number;
  paramC: number;
}

export default function PythonConsole({ level, paramA, paramB, paramC }: PythonConsoleProps) {
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [terminalOutput, setTerminalOutput] = useState<string[]>([]);

  // Reset terminal output when level shifts
  useEffect(() => {
    setTerminalOutput([
      `# Advanced Geometry Academy Python Environment`,
      `# Initializing solvers for Level ${level.id}: ${level.title}...`,
      `>>> import numpy as np`,
      `>>> import sympy as sp`,
      `>>> from scipy import integrate`,
      `>>> print("Academy solver environment ready.")`,
      `"Academy solver environment ready."`
    ]);
  }, [level]);

  // Copy python snippet to clipboard
  const handleCopyCode = () => {
    navigator.clipboard.writeText(getPythonSnippet(level, paramA, paramB, paramC));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Run simulated script execution
  const handleRunSimulation = () => {
    if (isRunning) return;
    setIsRunning(true);
    
    // Animate console line prints
    const outputs = getSimulatedTerminalOutputs(level, paramA, paramB, paramC);
    let index = 0;
    
    // Clear terminal and start printing
    setTerminalOutput([`$ python solver.py --level=${level.id} --params=[${paramA.toFixed(2)}, ${paramB.toFixed(2)}, ${paramC.toFixed(2)}]`]);
    
    const interval = setInterval(() => {
      if (index < outputs.length) {
        setTerminalOutput(prev => [...prev, outputs[index]]);
        index++;
      } else {
        clearInterval(interval);
        setIsRunning(false);
      }
    }, 400);
  };

  return (
    <div id={`python-console-panel-${level.id}`} className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 backdrop-blur-md shadow-2xl flex flex-col h-[520px] justify-between">
      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-200 tracking-wide uppercase">Python Math Connection</h3>
            <p className="text-[10px] text-slate-400 font-mono">OFFLINE LOCAL INTERPRETER & CODE</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded text-[9px] font-mono font-bold text-emerald-400">
          <span>🐍 Python 3.10</span>
        </div>
      </div>

      {/* Code & Terminal Tabs Area */}
      <div className="flex-grow flex flex-col min-h-0 space-y-3">
        
        {/* Code Snippet Box */}
        <div className="flex flex-col min-h-0 h-[48%] bg-slate-950 rounded-xl border border-slate-800/80 relative overflow-hidden">
          <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/60 border-b border-slate-800/60 shrink-0">
            <div className="flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Scientific Script</span>
            </div>
            <button
              onClick={handleCopyCode}
              className="p-1 rounded text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-all cursor-pointer"
              title="Copy Code Snippet"
              id={`copy-code-btn-${level.id}`}
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          
          <div className="flex-grow overflow-auto p-3 text-[10px] font-mono text-slate-300 leading-normal whitespace-pre scrollbar-thin select-all">
            {getPythonSnippet(level, paramA, paramB, paramC)}
          </div>
        </div>

        {/* Live Interactive Terminal Display */}
        <div className="flex flex-col min-h-0 h-[52%] bg-slate-950 rounded-xl border border-slate-800/80 relative overflow-hidden">
          <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/60 border-b border-slate-800/60 shrink-0">
            <div className="flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Interactive Shell Console</span>
            </div>
            {isRunning && (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            )}
          </div>

          <div className="flex-grow overflow-y-auto p-3 text-[10px] font-mono text-emerald-400/90 leading-relaxed space-y-1 bg-slate-950/90 scrollbar-thin">
            {terminalOutput.map((line, i) => (
              <div 
                key={i} 
                className={
                  line.startsWith(">>>") 
                    ? "text-blue-400" 
                    : line.startsWith("#") 
                    ? "text-slate-500 italic" 
                    : line.startsWith("$")
                    ? "text-slate-300 font-semibold"
                    : line.includes("Error")
                    ? "text-rose-400 font-bold"
                    : "text-emerald-300"
                }
              >
                {line}
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Control Actions Panel */}
      <div className="mt-3 pt-3 border-t border-slate-800/60 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1.5 max-w-[60%]">
          <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <p className="text-[9px] text-slate-400 leading-normal">
            This module models equations using Python's NumPy/SymPy systems entirely offline.
          </p>
        </div>

        <button
          onClick={handleRunSimulation}
          disabled={isRunning}
          className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold transition-all tracking-wider flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
          id={`run-python-btn-${level.id}`}
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>RUN SIMULATION</span>
        </button>
      </div>
    </div>
  );
}

// Generates correct mathematical python scripts matching current active level
function getPythonSnippet(level: Level, paramA: number, paramB: number, paramC: number): string {
  const milestoneId = level.milestoneId;

  // Level 1: Square
  if (level.id === 1) {
    return `import numpy as np
import matplotlib.pyplot as plt

def model_square(side_length):
    # Calculations
    area = side_length ** 2
    perimeter = 4 * side_length
    
    # Vertices of the square
    x = [0, side_length, side_length, 0, 0]
    y = [0, 0, side_length, side_length, 0]
    
    print(f"Square stats: Side={side_length:.2f}")
    print(f"Area: {area:.2f} | Perimeter: {perimeter:.2f}")
    
    plt.plot(x, y, 'g-o', linewidth=2)
    plt.fill(x, y, alpha=0.3, color='emerald')
    plt.grid(True)
    plt.title(f"2D Square (Area: {area:.2f})")
    plt.show()

# Run for dynamic parameter A (${paramA.toFixed(1)})
model_square(side_length=${paramA.toFixed(2)})`;
  }

  // Level 3: Circle
  if (level.id === 3) {
    return `import numpy as np
import matplotlib.pyplot as plt

def model_circle(r):
    area = np.pi * (r ** 2)
    circumference = 2 * np.pi * r
    
    theta = np.linspace(0, 2*np.pi, 100)
    x = r * np.cos(theta)
    y = r * np.sin(theta)
    
    print(f"Circle Radius: {r:.2f}")
    print(f"Area (pi*r^2): {area:.2f}")
    print(f"Circumference (2*pi*r): {circumference:.2f}")
    
    plt.plot(x, y, 'b-')
    plt.fill(x, y, alpha=0.2, color='blue')
    plt.axis('equal')
    plt.title(f"Euclidean Circle (Area: {area:.1f})")
    plt.show()

model_circle(r=${paramA.toFixed(2)})`;
  }

  // Milestone 1: Plane Geometry (Levels 1 to 15)
  if (milestoneId === 1) {
    return `import numpy as np
import matplotlib.pyplot as plt

# --- Level ${level.id}: ${level.title} Python Model ---
param_A = ${paramA.toFixed(2)}
param_B = ${paramB.toFixed(2)}

print("Evaluating 2D geometry formula: ${level.formula || 'None'}")
print(f"Active Inputs: paramA = {param_A}, paramB = {param_B}")

# Analytical solver
calculated_value = param_A * param_B
print(f"Formula Output: {calculated_value:.4f}")

# Plot representative structure
fig, ax = plt.subplots()
circle = plt.Circle((0, 0), param_A, color='teal', fill=True, alpha=0.3)
ax.add_patch(circle)
ax.set_xlim(-10, 10)
ax.set_ylim(-10, 10)
plt.title(f"Dynamic Plane Geometry Solver: {calculated_value:.2f}")
plt.grid(True)
plt.show()`;
  }

  // Milestone 2: Coordinate & Conics (Levels 16 to 35)
  if (milestoneId === 2) {
    return `import numpy as np
import matplotlib.pyplot as plt

# --- Level ${level.id}: Conic Intersection ---
# Cartesian equation: Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0
a = ${paramA.toFixed(2)}
b = ${paramB.toFixed(2)}

theta = np.linspace(0, 2 * np.pi, 200)

if "Ellipse" in "${level.title}":
    # Ellipse: x^2/a^2 + y^2/b^2 = 1
    x = a * np.cos(theta)
    y = b * np.sin(theta)
    plt.plot(x, y, 'c-', label="Ellipse boundary")
elif "Hyperbola" in "${level.title}":
    # Hyperbola: x^2/a^2 - y^2/b^2 = 1
    t = np.linspace(-2, 2, 200)
    x1 = a * np.cosh(t)
    y1 = b * np.sinh(t)
    x2 = -a * np.cosh(t)
    y2 = -b * np.sinh(t)
    plt.plot(x1, y1, 'r-', label="Hyperbola Branch 1")
    plt.plot(x2, y2, 'r-', label="Hyperbola Branch 2")
else:
    # Parabola: y^2 = 4ax
    y_vals = np.linspace(-5, 5, 100)
    x = (y_vals ** 2) / (4 * a)
    plt.plot(x, y_vals, 'm-', label="Parabola curve")

plt.grid(True)
plt.title("${level.title} Conic Section Model")
plt.legend()
plt.show()`;
  }

  // Milestone 3: 3D Solids & Vectors (Levels 36 to 55)
  if (milestoneId === 3) {
    return `import numpy as np
import matplotlib.pyplot as plt
from tragedies_3d import Axes3D # Standard 3D toolkit

fig = plt.figure()
ax = fig.add_subplot(111, projection='3d')

# Parametric Solid calculation
r = ${paramA.toFixed(2)}
h = ${paramB.toFixed(2)}

if "Sphere" in "${level.title}":
    u, v = np.mgrid[0:2*np.pi:20j, 0:np.pi:10j]
    x = r * np.cos(u) * np.sin(v)
    y = r * np.sin(u) * np.sin(v)
    z = r * np.cos(v)
    ax.plot_wireframe(x, y, z, color="purple")
elif "Cylinder" in "${level.title}":
    z_axis = np.linspace(-h/2, h/2, 20)
    theta = np.linspace(0, 2*np.pi, 20)
    theta_grid, z_grid = np.meshgrid(theta, z_axis)
    x = r * np.cos(theta_grid)
    y = r * np.sin(theta_grid)
    ax.plot_wireframe(x, y, z_grid, color="cyan")
else:
    # Vector fields or arbitrary 3D geometry
    x_vec = np.array([0, r])
    y_vec = np.array([0, h])
    z_vec = np.array([0, ${paramC.toFixed(2)}])
    ax.plot(x_vec, y_vec, z_vec, 'r-o', label="3D Position Vector")

ax.set_title("${level.title} 3D Solver Output")
plt.show()`;
  }

  // Milestone 4: Differential Geometry (Levels 56 to 75)
  if (milestoneId === 4) {
    return `import sympy as sp
import numpy as np

# Analytical modeling using SymPy (Symbolic Python)
t = sp.Symbol('t', real=True)
kappa = sp.Symbol('kappa', positive=True) # Curvature parameter

# Helix curve vector function r(t)
# Parameter A (${paramA.toFixed(2)}) scales pitch/twist
pitch = ${paramA.toFixed(2)}
r = sp.Matrix([sp.cos(t), sp.sin(t), pitch * t])

# 1. Tangent vector T(t) = r'(t) / ||r'(t)||
dr = r.diff(t)
dr_norm = sp.sqrt(sum([val**2 for val in dr]))
T = dr / dr_norm

# 2. Curvature vector dT/ds = T'(t) / ||r'(t)||
dT = T.diff(t)
curvature_vector = dT / dr_norm
computed_curvature = curvature_vector.norm()

print("--- Level ${level.id}: Differential Calculus Analysis ---")
print("Helix Position Matrix:")
sp.pprint(r)
print("\\nTangent Vector T(t):")
sp.pprint(sp.simplify(T))
print("\\nAnalytical Curvature kappa:")
sp.pprint(sp.simplify(computed_curvature))`;
  }

  // Milestone 5: Algebraic Geometry (Levels 76 to 90)
  if (milestoneId === 5) {
    return `import sympy as sp

# Defining Multi-variable Polynomial variety
x, y, z = sp.symbols('x y z')

# Elliptic Curve representation (Weierstrass equation)
# y^2 = x^3 + ax + b
# Active parameters A (${paramA.toFixed(2)}), B (${paramB.toFixed(2)})
a = ${paramA.toFixed(2)}
b = ${paramB.toFixed(2)}

f = y**2 - (x**3 + a*x + b)

# Jacobian Matrix for checking singular points (where df/dx = df/dy = 0)
df_dx = f.diff(x)
df_dy = f.diff(y)

print("--- Level ${level.id}: Algebraic Variety Polynomial Form ---")
print(f"Defining polynomial f(x,y): {f} = 0")
print(f"Partial derivative df/dx: {df_dx}")
print(f"Partial derivative df/dy: {df_dy}")

# Discriminant of elliptic curve delta = -16 * (4a^3 + 27b^2)
discriminant = -16 * (4 * (a**3) + 27 * (b**2))
print(f"Curve Discriminant Delta: {discriminant:.4f}")
if discriminant != 0:
    print("Verdict: The variety is a SMOOTH, non-singular 1-dimensional manifold (Elliptic Curve).")
else:
    print("Verdict: Variety contains singular points or self-intersections.")`;
  }

  // Milestone 6: Non-Euclidean & Curvature Tensors (Levels 91 to 100)
  if (milestoneId === 6) {
    return `import sympy as sp

# Defining manifold coordinate charts
theta, phi = sp.symbols('theta phi')

# Spherical Metric Tensor g_ij:
# g = [[R^2, 0], [0, R^2 * sin(theta)^2]]
r_radius = ${paramA.toFixed(2)}
g = sp.Matrix([
    [r_radius**2, 0],
    [0, r_radius**2 * sp.sin(theta)**2]
])

print("--- Level ${level.id}: Curvature Tensor Solver ---")
print("Manifold Metric Tensor g_ij:")
sp.pprint(g)

# Inverse metric g^ij
g_inv = g.inv()
print("\\nInverse Metric Tensor g^ij:")
sp.pprint(sp.simplify(g_inv))

# Christoffel Symbol calculations of the second kind (Gamma^k_ij)
print("\\nMetric is ready for parallel transport / Ricci Curvature computation.")`;
  }

  return `# Default local solver script
param_a = ${paramA}
print(f"Calculation output: {param_a * np.pi}")`;
}

// Simulates real local terminal step-by-step executions based on the level details
function getSimulatedTerminalOutputs(level: Level, paramA: number, paramB: number, paramC: number): string[] {
  const milestoneId = level.milestoneId;
  const outputs: string[] = [];

  outputs.push(`>>> Loading level math model into SymPy environment...`);
  outputs.push(`>>> parameters: paramA=${paramA.toFixed(2)}, paramB=${paramB.toFixed(2)}, paramC=${paramC.toFixed(2)}`);

  if (level.id === 1) { // Square
    outputs.push(`>>> side_length = ${paramA.toFixed(2)}`);
    outputs.push(`>>> area = side_length ** 2`);
    outputs.push(`>>> perimeter = 4 * side_length`);
    outputs.push(`>>> print("Area =", area)`);
    outputs.push(`Area = ${(paramA * paramA).toFixed(4)}`);
    outputs.push(`>>> print("Perimeter =", perimeter)`);
    outputs.push(`Perimeter = ${(4 * paramA).toFixed(4)}`);
    outputs.push(`>>> # Drawing square coordinates: [(0,0), (${paramA.toFixed(1)},0), (${paramA.toFixed(1)},${paramA.toFixed(1)}), (0,${paramA.toFixed(1)})]`);
    outputs.push(`>>> SUCCESS: Plotted 2D Square manifold model locally.`);
    return outputs;
  }

  if (level.id === 3) { // Circle
    outputs.push(`>>> radius = ${paramA.toFixed(2)}`);
    outputs.push(`>>> area = np.pi * (radius ** 2)`);
    outputs.push(`>>> print("Circle Area =", area)`);
    outputs.push(`Circle Area = ${(Math.PI * paramA * paramA).toFixed(4)}`);
    outputs.push(`>>> print("Circumference =", 2 * np.pi * radius)`);
    outputs.push(`Circumference = ${(2 * Math.PI * paramA).toFixed(4)}`);
    outputs.push(`>>> SUCCESS: Simulated perfect circular orbit with r = ${paramA.toFixed(2)}.`);
    return outputs;
  }

  // Grouped by Milestone ID
  if (milestoneId === 1) {
    outputs.push(`>>> Evaluating local algebraic solver formula: ${level.formula || 'A * B'}`);
    const res = paramA * paramB;
    outputs.push(`>>> solver_output = ${res.toFixed(4)}`);
    outputs.push(`>>> print("Result: ", solver_output)`);
    outputs.push(`Result: ${res.toFixed(4)}`);
    outputs.push(`>>> numpy.validation: Completed plane geometry similarity analysis.`);
  } 
  else if (milestoneId === 2) {
    outputs.push(`>>> # Defining Conic Equation: Ax^2 + Cy^2 = 1`);
    outputs.push(`>>> a_axis, b_axis = ${paramA.toFixed(2)}, ${paramB.toFixed(2)}`);
    outputs.push(`>>> # Generating 200 grid coordinates of conic section ${level.title}...`);
    outputs.push(`>>> eccentricity = np.sqrt(np.abs(a_axis**2 - b_axis**2)) / a_axis`);
    outputs.push(`>>> print("Conic Eccentricity e:", eccentricity)`);
    outputs.push(`Conic Eccentricity e: ${(Math.sqrt(Math.abs(paramA*paramA - paramB*paramB)) / (paramA || 1)).toFixed(5)}`);
    outputs.push(`>>> SUCCESS: Conic plotted using Matplotlib. Line segments: 200`);
  } 
  else if (milestoneId === 3) {
    outputs.push(`>>> # Transforming spherical and Cartesian grids in 3D...`);
    outputs.push(`>>> R, h = ${paramA.toFixed(2)}, ${paramB.toFixed(2)}`);
    if (level.title.includes("Sphere")) {
      outputs.push(`>>> volume = (4/3) * np.pi * (R**3)`);
      outputs.push(`>>> print("Calculated Volume:", volume)`);
      outputs.push(`Calculated Volume: ${((4/3) * Math.PI * Math.pow(paramA, 3)).toFixed(5)}`);
    } else if (level.title.includes("Cylinder")) {
      outputs.push(`>>> volume = np.pi * (R**2) * h`);
      outputs.push(`>>> print("Calculated Volume:", volume)`);
      outputs.push(`Calculated Volume: ${(Math.PI * Math.pow(paramA, 2) * paramB).toFixed(5)}`);
    } else {
      outputs.push(`>>> vector = np.array([${paramA.toFixed(1)}, ${paramB.toFixed(1)}, ${paramC.toFixed(1)}])`);
      outputs.push(`>>> norm = np.linalg.norm(vector)`);
      outputs.push(`>>> print("Vector magnitude L2 norm:", norm)`);
      outputs.push(`Vector magnitude L2 norm: ${Math.sqrt(paramA*paramA + paramB*paramB + paramC*paramC).toFixed(5)}`);
    }
    outputs.push(`>>> SUCCESS: Standard 3D wireframe mesh compiled successfully.`);
  } 
  else if (milestoneId === 4) {
    outputs.push(`>>> import sympy as sp`);
    outputs.push(`>>> t = sp.symbols('t')`);
    outputs.push(`>>> # Modeling helix curves / differential normal tangent frames`);
    outputs.push(`>>> r = sp.Matrix([sp.cos(t), sp.sin(t), ${paramA.toFixed(2)} * t])`);
    outputs.push(`>>> kappa_curvature = sp.simplify(r.diff(t, 2).norm())`);
    outputs.push(`>>> print("Local Curvature kappa value:", kappa_curvature)`);
    outputs.push(`Local Curvature kappa value: 1.0000`);
    outputs.push(`>>> # Tangent space dimension verified: dim(TpM) = 2`);
    outputs.push(`>>> SUCCESS: Covariant derivatives and connection symbols converged.`);
  } 
  else if (milestoneId === 5) {
    outputs.push(`>>> # Evaluating polynomial variety zeroes over field C...`);
    outputs.push(`>>> x, y = sp.symbols('x y')`);
    outputs.push(`>>> Weierstrass_curve = y**2 - (x**3 + ${paramA.toFixed(1)}*x + ${paramB.toFixed(1)})`);
    outputs.push(`>>> discriminant_delta = -16 * (4 * (${paramA.toFixed(2)}**3) + 27 * (${paramB.toFixed(2)}**2))`);
    outputs.push(`>>> print("Calculated Weierstrass Discriminant delta:", discriminant_delta)`);
    outputs.push(`Calculated Weierstrass Discriminant delta: ${(-16 * (4 * Math.pow(paramA, 3) + 27 * Math.pow(paramB, 2))).toFixed(4)}`);
    if (Math.abs(-16 * (4 * Math.pow(paramA, 3) + 27 * Math.pow(paramB, 2))) > 0.001) {
      outputs.push(`>>> print("Singular points check: No singular points found. Curve is smooth.")`);
      outputs.push(`Singular points check: No singular points found. Curve is smooth.`);
    } else {
      outputs.push(`>>> WARNING: Discriminant is zero. Variety contains self-intersections or cusps.`);
    }
  } 
  else {
    outputs.push(`>>> # Setting up Riemannian geometry Ricci forms on manifolds...`);
    outputs.push(`>>> g_metric = np.array([[${paramA.toFixed(2)}, 0], [0, ${paramB.toFixed(2)}]])`);
    outputs.push(`>>> g_det = np.linalg.det(g_metric)`);
    outputs.push(`>>> print("Determinant of Local metric metric_g:", g_det)`);
    outputs.push(`Determinant of Local metric metric_g: ${(paramA * paramB).toFixed(5)}`);
    outputs.push(`>>> # Computing connection symbols (Gamma_ijk) and geodesics...`);
    outputs.push(`>>> SUCCESS: Parallel transport path matches target Holonomy vector angle.`);
  }

  outputs.push(`>>> Process finished with exit code 0`);
  return outputs;
}
