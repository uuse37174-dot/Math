import React, { useState, useEffect } from "react";
import { Level } from "../types";
import { Sliders, RotateCcw, HelpCircle, Activity } from "lucide-react";
import ThreeDCanvas from "./ThreeDCanvas";

interface GeometryVisualizerProps {
  level: Level;
  onParamsChanged?: (a: number, b: number, c: number) => void;
}

interface Point3D {
  x: number;
  y: number;
  z: number;
}

export default function GeometryVisualizer({ level, onParamsChanged }: GeometryVisualizerProps) {
  // Common interactive parameters depending on visualizer type
  const [paramA, setParamA] = useState<number>(1);
  const [paramB, setParamB] = useState<number>(1);
  const [paramC, setParamC] = useState<number>(0);

  // Notify parent on parameters changed
  useEffect(() => {
    if (onParamsChanged) {
      onParamsChanged(paramA, paramB, paramC);
    }
  }, [paramA, paramB, paramC, onParamsChanged]);
  
  // 3D WebGL / Flat SVG toggle state
  const [is3DMode, setIs3DMode] = useState<boolean>(false);

  // 3D rotation state
  const [yaw, setYaw] = useState<number>(35);
  const [pitch, setPitch] = useState<number>(25);

  // Synchronize state when level changes
  useEffect(() => {
    const params = level.visualizerParams;
    if (level.visualizerType === "2d-shape") {
      if (params.shape === "square") {
        setParamA(params.size || 5);
      } else if (params.shape === "rectangle") {
        setParamA(params.width || 8);
        setParamB(params.height || 5);
      } else if (params.shape === "circle") {
        setParamA(params.radius || 5);
      } else if (params.shape === "triangle" || params.shape === "right-triangle" || params.shape === "parallelogram") {
        setParamA(params.base || params.a || 6);
        setParamB(params.height || params.b || 4);
      } else if (params.shape === "trapezoid") {
        setParamA(params.baseA || 6);
        setParamB(params.baseB || 10);
        setParamC(params.height || 4);
      } else {
        setParamA(5);
        setParamB(5);
      }
    } else if (level.visualizerType === "conic-section") {
      setParamA(params.a || params.r || 4);
      setParamB(params.b || params.k || 3);
      setParamC(params.theta || 0);
    } else if (level.visualizerType === "3d-solid") {
      if (params.solidType === "cylinder" || params.solidType === "cone") {
        setParamA(params.radius || 3);
        setParamB(params.height || 8);
      } else if (params.solidType === "sphere") {
        setParamA(params.radius || 4);
      } else if (params.solidType === "cube" || params.solidType === "cube-euler") {
        setParamA(5); // width/height/depth
      } else {
        setParamA(4);
        setParamB(4);
      }
    } else if (level.visualizerType === "differential-curvature") {
      setParamA(params.radius || params.twist || 2); // saddle coefficient / helix scale
      setParamB(0); // target point on manifold
    } else if (level.visualizerType === "algebraic-curve") {
      setParamA(params.a || -3); // Weierstrass A
      setParamB(params.b || 1);  // Weierstrass B
      setParamC(0.5); // x coordinate for adding points
    } else if (level.visualizerType === "non-euclidean") {
      setParamA(0.4); // disk curvature/triangle zoom
      setParamB(0.5); // geodesic angle factor
    }

    const is3DType = ["3d-solid", "differential-curvature", "non-euclidean", "conic-section"].includes(level.visualizerType);
    setIs3DMode(is3DType);
  }, [level]);

  // Reset sliders to default values
  const handleReset = () => {
    const params = level.visualizerParams;
    setYaw(35);
    setPitch(25);
    if (level.visualizerType === "2d-shape") {
      setParamA(params.size || params.width || params.base || params.radius || params.baseA || 5);
      setParamB(params.height || params.baseB || 4);
      setParamC(params.height || 0);
    } else if (level.visualizerType === "conic-section") {
      setParamA(params.a || params.r || 4);
      setParamB(params.b || params.k || 3);
      setParamC(params.theta || 0);
    } else if (level.visualizerType === "3d-solid") {
      setParamA(params.radius || 3);
      setParamB(params.height || 8);
    } else if (level.visualizerType === "differential-curvature") {
      setParamA(params.radius || params.twist || 2);
      setParamB(0);
    } else if (level.visualizerType === "algebraic-curve") {
      setParamA(params.a || -3);
      setParamB(params.b || 1);
      setParamC(0.5);
    } else if (level.visualizerType === "non-euclidean") {
      setParamA(0.4);
      setParamB(0.5);
    }
  };

  // Helper for 3D orthographic projection
  const project3D = (p: Point3D, scale: number = 25, center = { x: 175, y: 150 }) => {
    const radYaw = (yaw * Math.PI) / 180;
    const radPitch = (pitch * Math.PI) / 180;

    // Rotate around Y-axis (Yaw)
    const x1 = p.x * Math.cos(radYaw) - p.z * Math.sin(radYaw);
    const z1 = p.x * Math.sin(radYaw) + p.z * Math.cos(radYaw);

    // Rotate around X-axis (Pitch)
    const y2 = p.y * Math.cos(radPitch) - z1 * Math.sin(radPitch);
    const z2 = p.y * Math.sin(radPitch) + z1 * Math.cos(radPitch);

    return {
      x: center.x + x1 * scale,
      y: center.y - y2 * scale, // invert Y for screen
      z: z2,
    };
  };

  // Render Visualizer Graphics
  const renderGraphics = () => {
    const width = 350;
    const height = 300;
    const center = { x: width / 2, y: height / 2 };

    const drawGrid = () => (
      <g opacity={0.3}>
        <line x1={0} y1={center.y} x2={width} y2={center.y} className="stroke-slate-500 stroke-1" />
        <line x1={center.x} y1={0} x2={center.x} y2={height} className="stroke-slate-500 stroke-1" />
        <circle cx={center.x} cy={center.y} r={2} className="fill-slate-400" />
      </g>
    );

    if (level.visualizerType === "2d-shape") {
      const shape = level.visualizerParams.shape;

      if (shape === "square") {
        const side = paramA * 20;
        const x = center.x - side / 2;
        const y = center.y - side / 2;
        return (
          <g>
            <rect x={x} y={y} width={side} height={side} className="stroke-emerald-400 stroke-2 fill-emerald-500/10" rx={2} />
            <text x={center.x} y={y - 10} textAnchor="middle" className="fill-emerald-300 font-mono text-xs">Side: {paramA.toFixed(1)}</text>
            <text x={center.x} y={center.y + 5} textAnchor="middle" className="fill-slate-300 text-sm font-medium">
              Area: {(paramA * paramA).toFixed(1)} u²
            </text>
          </g>
        );
      }

      if (shape === "rectangle") {
        const w = paramA * 15;
        const h = paramB * 15;
        const x = center.x - w / 2;
        const y = center.y - h / 2;
        return (
          <g>
            <rect x={x} y={y} width={w} height={h} className="stroke-emerald-400 stroke-2 fill-emerald-500/10" rx={2} />
            <text x={center.x} y={y - 10} textAnchor="middle" className="fill-emerald-300 font-mono text-xs">W: {paramA.toFixed(1)} | H: {paramB.toFixed(1)}</text>
            <text x={center.x} y={center.y + 5} textAnchor="middle" className="fill-slate-300 text-sm font-medium">
              Area: {(paramA * paramB).toFixed(1)} u²
            </text>
          </g>
        );
      }

      if (shape === "circle" || shape === "circle-angle" || shape === "thales-circle") {
        const r = paramA * 15;
        const angle = shape === "circle-angle" ? paramB : 90;
        const rad = (angle * Math.PI) / 180;
        const ptX = center.x + r * Math.cos(rad);
        const ptY = center.y - r * Math.sin(rad);
        return (
          <g>
            <circle cx={center.x} cy={center.y} r={r} className="stroke-emerald-400 stroke-2 fill-emerald-500/10" />
            <line x1={center.x} y1={center.y} x2={center.x + r} y2={center.y} className="stroke-emerald-300/60 stroke-dashed stroke-2" />
            <line x1={center.x} y1={center.y} x2={ptX} y2={ptY} className="stroke-emerald-300 stroke-2" />
            <circle cx={ptX} cy={ptY} r={5} className="fill-emerald-400" />
            
            {shape === "circle-angle" && (
              <>
                <path d={`M ${center.x + 20} ${center.y} A 20 20 0 0 0 ${center.x + 20 * Math.cos(rad)} ${center.y - 20 * Math.sin(rad)}`} className="stroke-emerald-300 stroke-2 fill-none" />
                <text x={center.x + 25} y={center.y - 10} className="fill-emerald-300 font-mono text-xs">Central θ: {angle}°</text>
                {/* Draw inscribed angle */}
                <line x1={center.x - r} y1={center.y} x2={ptX} y2={ptY} className="stroke-purple-400 stroke-2" />
                <line x1={center.x - r} y1={center.y} x2={center.x + r} y2={center.y} className="stroke-purple-400 stroke-2" />
                <text x={center.x - r + 15} y={center.y - 15} className="fill-purple-300 font-mono text-xs">Inscribed: {(angle / 2).toFixed(1)}°</text>
              </>
            )}

            {shape === "thales-circle" && (
              <>
                {/* Thales theorem vertex at point */}
                <line x1={center.x - r} y1={center.y} x2={ptX} y2={ptY} className="stroke-emerald-400 stroke-2" />
                <line x1={center.x + r} y1={center.y} x2={ptX} y2={ptY} className="stroke-emerald-400 stroke-2" />
                <line x1={center.x - r} y1={center.y} x2={center.x + r} y2={center.y} className="stroke-slate-500 stroke-2" />
                {/* Angle marker at point */}
                <circle cx={ptX} cy={ptY} r={4} className="fill-purple-400" />
                <text x={ptX} y={ptY - 12} textAnchor="middle" className="fill-purple-300 font-mono text-xs font-bold">90° Right Angle</text>
              </>
            )}

            {shape === "circle" && (
              <>
                <text x={center.x} y={center.y + 5} textAnchor="middle" className="fill-slate-300 text-sm font-medium">
                  Area: {(Math.PI * paramA * paramA).toFixed(1)} u²
                </text>
                <text x={center.x} y={center.y + 25} textAnchor="middle" className="fill-slate-400 text-xs">
                  Circumference: {(2 * Math.PI * paramA).toFixed(1)} u
                </text>
              </>
            )}
          </g>
        );
      }

      if (shape === "triangle" || shape === "right-triangle") {
        const base = paramA * 15;
        const h = paramB * 15;
        
        let p1 = { x: center.x - base / 2, y: center.y + h / 2 };
        let p2 = { x: center.x + base / 2, y: center.y + h / 2 };
        let p3 = shape === "right-triangle" 
          ? { x: center.x - base / 2, y: center.y - h / 2 }
          : { x: center.x, y: center.y - h / 2 };

        return (
          <g>
            <polygon points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`} className="stroke-emerald-400 stroke-2 fill-emerald-500/10" />
            <line x1={p3.x} y1={p3.y} x2={p3.x} y2={p1.y} className="stroke-dashed stroke-emerald-300/60 stroke-2" />
            <text x={p3.x + 8} y={(p3.y + p1.y)/2} className="fill-emerald-300 font-mono text-xs">H: {paramB.toFixed(1)}</text>
            <text x={center.x} y={p1.y + 15} textAnchor="middle" className="fill-emerald-300 font-mono text-xs">Base: {paramA.toFixed(1)}</text>
            <text x={center.x} y={center.y + 35} textAnchor="middle" className="fill-slate-300 text-sm font-medium">
              Area: {(0.5 * paramA * paramB).toFixed(1)} u²
            </text>
          </g>
        );
      }

      if (shape === "parallelogram") {
        const base = paramA * 15;
        const h = paramB * 15;
        const shift = 25;
        
        let p1 = { x: center.x - base / 2 - shift, y: center.y + h / 2 };
        let p2 = { x: center.x + base / 2 - shift, y: center.y + h / 2 };
        let p3 = { x: center.x + base / 2 + shift, y: center.y - h / 2 };
        let p4 = { x: center.x - base / 2 + shift, y: center.y - h / 2 };

        return (
          <g>
            <polygon points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y} ${p4.x},${p4.y}`} className="stroke-emerald-400 stroke-2 fill-emerald-500/10" />
            <line x1={p4.x} y1={p4.y} x2={p4.x} y2={p1.y} className="stroke-dashed stroke-emerald-300/40 stroke-2" />
            <text x={p4.x - 15} y={center.y} className="fill-emerald-300 font-mono text-xs">H: {paramB.toFixed(1)}</text>
            <text x={center.x} y={p1.y + 15} textAnchor="middle" className="fill-emerald-300 font-mono text-xs">Base: {paramA.toFixed(1)}</text>
            <text x={center.x} y={center.y} textAnchor="middle" className="fill-slate-300 text-sm font-medium">
              Area: {(paramA * paramB).toFixed(1)} u²
            </text>
          </g>
        );
      }

      if (shape === "trapezoid") {
        const baseA = paramA * 12;
        const baseB = paramB * 12;
        const h = paramC * 15;
        
        let p1 = { x: center.x - baseB / 2, y: center.y + h / 2 };
        let p2 = { x: center.x + baseB / 2, y: center.y + h / 2 };
        let p3 = { x: center.x + baseA / 2, y: center.y - h / 2 };
        let p4 = { x: center.x - baseA / 2, y: center.y - h / 2 };

        return (
          <g>
            <polygon points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y} ${p4.x},${p4.y}`} className="stroke-emerald-400 stroke-2 fill-emerald-500/10" />
            <line x1={p4.x} y1={p4.y} x2={p4.x} y2={p1.y} className="stroke-dashed stroke-emerald-300/40 stroke-2" />
            <text x={p4.x - 15} y={center.y} className="fill-emerald-300 font-mono text-xs">H: {paramC.toFixed(1)}</text>
            <text x={center.x} y={p4.y - 10} textAnchor="middle" className="fill-emerald-300 font-mono text-xs">Base A: {paramA.toFixed(1)}</text>
            <text x={center.x} y={p1.y + 15} textAnchor="middle" className="fill-emerald-300 font-mono text-xs">Base B: {paramB.toFixed(1)}</text>
            <text x={center.x} y={center.y + 5} textAnchor="middle" className="fill-slate-300 text-sm font-medium">
              Area: {(((paramA + paramB) / 2) * paramC).toFixed(1)} u²
            </text>
          </g>
        );
      }

      if (shape === "pentagon" || shape === "hexagon") {
        const sides = shape === "pentagon" ? 5 : 6;
        const r = paramA * 12;
        const pts: string[] = [];
        for (let i = 0; i < sides; i++) {
          const theta = (i * 2 * Math.PI) / sides - Math.PI / 2;
          const x = center.x + r * Math.cos(theta);
          const y = center.y + r * Math.sin(theta);
          pts.push(`${x},${y}`);
        }
        return (
          <g>
            <polygon points={pts.join(" ")} className="stroke-emerald-400 stroke-2 fill-emerald-500/10" />
            {pts.map((pt, i) => {
              const [x, y] = pt.split(",");
              return <circle key={i} cx={x} cy={y} r={4} className="fill-emerald-300" />;
            })}
            <text x={center.x} y={center.y + 5} textAnchor="middle" className="fill-slate-300 text-xs">
              Regular {shape === "pentagon" ? "Pentagon" : "Hexagon"}
            </text>
            <text x={center.x} y={center.y + 20} textAnchor="middle" className="fill-slate-400 text-xs font-mono">
              Sides: {sides} | Radius: {paramA.toFixed(1)}
            </text>
          </g>
        );
      }

      if (shape === "similar-triangles") {
        const base = 40;
        const h = 30;
        const scale = paramA; // dilation multiplier

        // Smaller triangle
        let s_p1 = { x: center.x - 70 - base / 2, y: center.y + h / 2 };
        let s_p2 = { x: center.x - 70 + base / 2, y: center.y + h / 2 };
        let s_p3 = { x: center.x - 70, y: center.y - h / 2 };

        // Larger dilated triangle
        const bLarge = base * scale;
        const hLarge = h * scale;
        let l_p1 = { x: center.x + 60 - bLarge / 2, y: center.y + hLarge / 2 };
        let l_p2 = { x: center.x + 60 + bLarge / 2, y: center.y + hLarge / 2 };
        let l_p3 = { x: center.x + 60, y: center.y - hLarge / 2 };

        return (
          <g>
            {/* Small shape */}
            <polygon points={`${s_p1.x},${s_p1.y} ${s_p2.x},${s_p2.y} ${s_p3.x},${s_p3.y}`} className="stroke-emerald-400 stroke-2 fill-emerald-500/5" />
            <text x={center.x - 70} y={s_p1.y + 15} textAnchor="middle" className="fill-slate-400 text-xs">Base: 2.0</text>
            <text x={center.x - 110} y={center.y} className="fill-slate-400 text-xs">H: 1.5</text>

            {/* Large shape */}
            <polygon points={`${l_p1.x},${l_p1.y} ${l_p2.x},${l_p2.y} ${l_p3.x},${l_p3.y}`} className="stroke-purple-400 stroke-2 fill-purple-500/10" />
            <text x={center.x + 60} y={l_p1.y + 15} textAnchor="middle" className="fill-purple-300 text-xs font-mono">Base: {(2.0 * scale).toFixed(1)}</text>
            <text x={center.x + 60 + bLarge / 2 + 5} y={center.y} className="fill-purple-300 text-xs font-mono">H: {(1.5 * scale).toFixed(1)}</text>

            <text x={center.x} y={center.y - 100} textAnchor="middle" className="fill-slate-300 font-semibold text-sm">
              Similarity Scale Ratio: {scale.toFixed(1)}x
            </text>
          </g>
        );
      }

      if (shape === "trig-unit-circle") {
        const r = 80;
        const angle = paramC; // sweep angle
        const rad = (angle * Math.PI) / 180;
        const ptX = center.x + r * Math.cos(rad);
        const ptY = center.y - r * Math.sin(rad);

        return (
          <g>
            {/* Grid */}
            <line x1={center.x - 110} y1={center.y} x2={center.x + 110} y2={center.y} className="stroke-slate-700 stroke-1" />
            <line x1={center.x} y1={center.y - 110} x2={center.x} y2={center.y + 110} className="stroke-slate-700 stroke-1" />
            
            <circle cx={center.x} cy={center.y} r={r} className="stroke-slate-600 stroke-1 fill-none" />
            
            {/* Triangle inside circle */}
            <line x1={center.x} y1={center.y} x2={ptX} y2={ptY} className="stroke-emerald-400 stroke-2" />
            <line x1={ptX} y1={ptY} x2={ptX} y2={center.y} className="stroke-rose-400 stroke-2" />
            <line x1={center.x} y1={center.y} x2={ptX} y2={center.y} className="stroke-blue-400 stroke-2" />
            
            <circle cx={ptX} cy={ptY} r={4} className="fill-emerald-400" />
            
            <text x={ptX + 10} y={ptY - 5} className="fill-emerald-300 text-xs font-mono">P(cos, sin)</text>
            <text x={center.x + r/2} y={center.y + 15} className="fill-blue-300 text-xs font-mono">Cos: {Math.cos(rad).toFixed(2)}</text>
            <text x={ptX - 45} y={(ptY + center.y)/2} className="fill-rose-300 text-xs font-mono">Sin: {Math.sin(rad).toFixed(2)}</text>
            
            <path d={`M ${center.x + 15} ${center.y} A 15 15 0 0 0 ${center.x + 15 * Math.cos(rad)} ${center.y - 15 * Math.sin(rad)}`} className="stroke-purple-400 fill-none" />
            <text x={center.x + 20} y={center.y - 10} className="fill-purple-300 text-xs font-mono">θ: {angle.toFixed(0)}°</text>
          </g>
        );
      }

      if (shape === "cyclic-quad") {
        const r = 90;
        const angleA = paramA;
        const radA = (angleA * Math.PI) / 180;
        
        // Cyclic vertices
        const p1 = { x: center.x + r * Math.cos(radA), y: center.y - r * Math.sin(radA) };
        const p2 = { x: center.x + r * Math.cos(1.2 * Math.PI), y: center.y - r * Math.sin(1.2 * Math.PI) };
        const p3 = { x: center.x + r * Math.cos(radA + Math.PI), y: center.y - r * Math.sin(radA + Math.PI) };
        const p4 = { x: center.x + r * Math.cos(0.3 * Math.PI), y: center.y - r * Math.sin(0.3 * Math.PI) };

        return (
          <g>
            <circle cx={center.x} cy={center.y} r={r} className="stroke-slate-700 stroke-1 fill-none" />
            <polygon points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y} ${p4.x},${p4.y}`} className="stroke-emerald-400 stroke-2 fill-emerald-500/5" />
            <circle cx={p1.x} cy={p1.y} r={4} className="fill-emerald-300" />
            <circle cx={p3.x} cy={p3.y} r={4} className="fill-purple-300" />
            <text x={p1.x + 5} y={p1.y - 5} className="fill-emerald-300 text-xs font-mono">∠A: {angleA}°</text>
            <text x={p3.x - 30} y={p3.y + 15} className="fill-purple-300 text-xs font-mono">∠C: {180 - angleA}°</text>
            <text x={center.x} y={center.y} textAnchor="middle" className="fill-slate-400 text-xs">∠A + ∠C = 180°</text>
          </g>
        );
      }
    }

    if (level.visualizerType === "conic-section") {
      const type = level.visualizerParams.conicType;

      if (type === "overview") {
        return (
          <g>
            {drawGrid()}
            {/* Draw layered ellipse/parabola/circle */}
            <circle cx={center.x} cy={center.y} r={35} className="stroke-emerald-400/50 stroke-2 fill-none" />
            <ellipse cx={center.x} cy={center.y} rx={75} ry={40} className="stroke-blue-400/70 stroke-2 fill-none" />
            <path d={`M ${center.x - 80} ${center.y - 60} Q ${center.x + 80} ${center.y} ${center.x - 80} ${center.y + 60}`} className="stroke-pink-400/70 stroke-2 fill-none" />
            <text x={center.x} y={center.y + 70} textAnchor="middle" className="fill-slate-300 text-xs font-semibold">
              The Conic Family: Circle, Ellipse, Parabola & Hyperbola
            </text>
          </g>
        );
      }

      if (type === "parabola" || type === "parabola-directrix") {
        const a = paramA; // focus scale
        const focalX = center.x + a * 15;
        const directrixX = center.x - a * 15;

        // Path of parabola: y^2 = 4ax => x = y^2 / 4a
        const points: string[] = [];
        for (let y = -120; y <= 120; y += 5) {
          const x = (y * y) / (4 * a * 15);
          points.push(`${center.x + x},${center.y + y}`);
        }

        return (
          <g>
            {drawGrid()}
            <path d={`M ${points.join(" L ")}`} className="stroke-emerald-400 stroke-2 fill-none" />
            
            {/* Focus Point */}
            <circle cx={focalX} cy={center.y} r={5} className="fill-rose-400" />
            <text x={focalX + 8} y={center.y - 10} className="fill-rose-300 text-xs font-mono">Focus F({a.toFixed(1)}, 0)</text>

            {/* Directrix Line */}
            <line x1={directrixX} y1={20} x2={directrixX} y2={height - 20} className="stroke-indigo-400 stroke-2 stroke-dashed" />
            <text x={directrixX - 10} y={35} textAnchor="end" className="fill-indigo-300 text-xs font-mono">Directrix x={-a.toFixed(1)}</text>

            {/* Equal distance demonstration */}
            {points.length > 0 && (
              <>
                {/* Pick a point on curve */}
                <circle cx={center.x + 60} cy={center.y + 60} r={5} className="fill-blue-400" />
                <line x1={center.x + 60} y1={center.y + 60} x2={focalX} y2={center.y} className="stroke-blue-300/60 stroke-1" />
                <line x1={center.x + 60} y1={center.y + 60} x2={directrixX} y2={center.y + 60} className="stroke-blue-300/60 stroke-1" />
                <text x={center.x + 40} y={center.y + 45} className="fill-blue-200 text-xxs font-mono">dist1 = dist2</text>
              </>
            )}
          </g>
        );
      }

      if (type === "ellipse" || type === "ellipse-ecc") {
        const a = paramA * 15;
        const b = paramB * 15;
        
        // Calculate focal distance: c = sqrt(a^2 - b^2)
        const cSq = a * a - b * b;
        const c = cSq > 0 ? Math.sqrt(cSq) : 0;
        const eccentricity = a > 0 ? c / a : 0;

        return (
          <g>
            {drawGrid()}
            <ellipse cx={center.x} cy={center.y} rx={a} ry={b} className="stroke-emerald-400 stroke-2 fill-emerald-500/10" />
            
            {/* Foci */}
            {c > 0 && (
              <>
                <circle cx={center.x - c} cy={center.y} r={4} className="fill-rose-400" />
                <circle cx={center.x + c} cy={center.y} r={4} className="fill-rose-400" />
                <text x={center.x - c} y={center.y + 15} textAnchor="middle" className="fill-rose-300 text-xxs font-mono">F₁</text>
                <text x={center.x + c} y={center.y + 15} textAnchor="middle" className="fill-rose-300 text-xxs font-mono">F₂</text>
              </>
            )}

            <text x={center.x} y={center.y - b - 15} textAnchor="middle" className="fill-slate-300 text-xs">
              Semi-Major a: {(a/15).toFixed(1)} | Semi-Minor b: {(b/15).toFixed(1)}
            </text>
            <text x={center.x} y={center.y + b + 25} textAnchor="middle" className="fill-slate-400 font-mono text-xs">
              Eccentricity e: {eccentricity.toFixed(2)}
            </text>
          </g>
        );
      }

      if (type === "hyperbola" || type === "hyperbola-ecc") {
        const a = paramA * 10;
        const b = paramB * 10;

        // Path: x^2/a^2 - y^2/b^2 = 1 => x = a * sqrt(1 + y^2/b^2)
        const pointsLeft: string[] = [];
        const pointsRight: string[] = [];
        for (let y = -120; y <= 120; y += 5) {
          const x = a * Math.sqrt(1 + (y * y) / (b * b));
          pointsRight.push(`${center.x + x},${center.y + y}`);
          pointsLeft.push(`${center.x - x},${center.y + y}`);
        }

        return (
          <g>
            {drawGrid()}
            <path d={`M ${pointsRight.join(" L ")}`} className="stroke-emerald-400 stroke-2 fill-none" />
            <path d={`M ${pointsLeft.join(" L ")}`} className="stroke-emerald-400 stroke-2 fill-none" />
            
            {/* Asymptotes: y = +- (b/a)x => y_screen = center.y +- (b/a)*(x - center.x) */}
            <line x1={0} y1={center.y - (b / a) * center.x} x2={width} y2={center.y + (b / a) * (width - center.x)} className="stroke-purple-400/50 stroke-1 stroke-dashed" />
            <line x1={0} y1={center.y + (b / a) * center.x} x2={width} y2={center.y - (b / a) * (width - center.x)} className="stroke-purple-400/50 stroke-1 stroke-dashed" />

            <text x={20} y={height - 20} className="fill-slate-400 text-xs font-mono">
              Asymptotes: y = ±{(b/a).toFixed(2)}x
            </text>
          </g>
        );
      }

      if (level.visualizerParams.coordinateSystem === "polar") {
        const r = paramA * 15;
        const thetaRad = (paramC * Math.PI) / 180;
        const ptX = center.x + r * Math.cos(thetaRad);
        const ptY = center.y - r * Math.sin(thetaRad);

        return (
          <g>
            {/* Concentric grid */}
            {[20, 40, 60, 80, 100].map((radius, i) => (
              <circle key={i} cx={center.x} cy={center.y} r={radius} className="stroke-slate-800 stroke-1 fill-none" />
            ))}
            {drawGrid()}
            {/* Polar Vector */}
            <line x1={center.x} y1={center.y} x2={ptX} y2={ptY} className="stroke-emerald-400 stroke-2" />
            <circle cx={ptX} cy={ptY} r={5} className="fill-emerald-400" />
            <text x={ptX + 8} y={ptY - 8} className="fill-emerald-300 font-mono text-xs">P(r: {(r/15).toFixed(1)}, θ: {paramC}°)</text>
          </g>
        );
      }

      if (level.visualizerParams.curveType === "parametric-spiro") {
        const ratio = paramA; // teeth ratio
        const r1 = 60;
        const r2 = r1 / ratio;
        
        const pathPoints: string[] = [];
        for (let t = 0; t <= 12 * Math.PI; t += 0.05) {
          const x = (r1 - r2) * Math.cos(t) + r2 * Math.cos((r1 - r2) * t / r2);
          const y = (r1 - r2) * Math.sin(t) - r2 * Math.sin((r1 - r2) * t / r2);
          pathPoints.push(`${center.x + x},${center.y + y}`);
        }

        return (
          <g>
            <path d={`M ${pathPoints.join(" L ")}`} className="stroke-purple-400 stroke-2 fill-none animate-pulse" />
            <text x={center.x} y={height - 15} textAnchor="middle" className="fill-slate-400 text-xs font-mono">
              Parametric Spirograph | Ratio: {ratio.toFixed(1)}
            </text>
          </g>
        );
      }
    }

    if (level.visualizerType === "3d-solid") {
      const type = level.visualizerParams.solidType;

      // Project arrays of 3D vertices
      const drawWireframe = (vertices: Point3D[], edges: number[][], strokeClass = "stroke-emerald-400") => {
        const projected = vertices.map(v => project3D(v));
        return (
          <g>
            {edges.map(([i, j], idx) => {
              const p1 = projected[i];
              const p2 = projected[j];
              return (
                <line
                  key={idx}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  className={`${strokeClass} stroke-2`}
                  strokeLinecap="round"
                />
              );
            })}
            {projected.map((p, idx) => (
              <circle key={idx} cx={p.x} cy={p.y} r={4} className="fill-slate-300" />
            ))}
          </g>
        );
      };

      if (type === "cube" || type === "cube-euler") {
        const s = paramA / 2;
        const vertices: Point3D[] = [
          { x: -s, y: -s, z: -s },
          { x: s, y: -s, z: -s },
          { x: s, y: s, z: -s },
          { x: -s, y: s, z: -s },
          { x: -s, y: -s, z: s },
          { x: s, y: -s, z: s },
          { x: s, y: s, z: s },
          { x: -s, y: s, z: s },
        ];
        const edges = [
          [0, 1], [1, 2], [2, 3], [3, 0], // back
          [4, 5], [5, 6], [6, 7], [7, 4], // front
          [0, 4], [1, 5], [2, 6], [3, 7], // joiners
        ];

        return (
          <g>
            {drawWireframe(vertices, edges)}
            {type === "cube-euler" && (
              <g>
                <text x={20} y={height - 20} className="fill-purple-300 text-xs font-mono">
                  Vertices V=8 | Edges E=12 | Faces F=6
                </text>
                <text x={20} y={height - 5} className="fill-emerald-300 text-xs font-mono font-bold">
                  V - E + F = 8 - 12 + 6 = 2
                </text>
              </g>
            )}
          </g>
        );
      }

      if (type === "tetrahedron") {
        const s = 3;
        const vertices: Point3D[] = [
          { x: 0, y: s, z: 0 },
          { x: -s, y: -s/2, z: s },
          { x: s, y: -s/2, z: s },
          { x: 0, y: -s/2, z: -s },
        ];
        const edges = [
          [0, 1], [0, 2], [0, 3],
          [1, 2], [2, 3], [3, 1],
        ];
        return drawWireframe(vertices, edges, "stroke-purple-400");
      }

      if (type === "icosahedron") {
        // Simple representation of an icosahedron or a wireframe double pyramid
        const s = 4;
        const vertices: Point3D[] = [
          { x: 0, y: s, z: 0 }, // top
          { x: 0, y: -s, z: 0 }, // bottom
          // middle ring
          { x: s * Math.cos(0), y: 0, z: s * Math.sin(0) },
          { x: s * Math.cos(2*Math.PI/5), y: 0, z: s * Math.sin(2*Math.PI/5) },
          { x: s * Math.cos(4*Math.PI/5), y: 0, z: s * Math.sin(4*Math.PI/5) },
          { x: s * Math.cos(6*Math.PI/5), y: 0, z: s * Math.sin(6*Math.PI/5) },
          { x: s * Math.cos(8*Math.PI/5), y: 0, z: s * Math.sin(8*Math.PI/5) },
        ];
        const edges = [
          [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
          [1, 2], [1, 3], [1, 4], [1, 5], [1, 6],
          [2, 3], [3, 4], [4, 5], [5, 6], [6, 2],
        ];
        return drawWireframe(vertices, edges, "stroke-indigo-400");
      }

      if (type === "cylinder") {
        const r = paramA;
        const h = paramB / 2;
        const ringSegments = 16;
        const vertices: Point3D[] = [];
        const edges: number[][] = [];

        // Bottom ring (0 to 15) and Top ring (16 to 31)
        for (let i = 0; i < ringSegments; i++) {
          const theta = (i * 2 * Math.PI) / ringSegments;
          const x = r * Math.cos(theta);
          const z = r * Math.sin(theta);
          vertices.push({ x, y: -h, z }); // bottom
          vertices.push({ x, y: h, z });  // top
        }

        // Draw ring links
        for (let i = 0; i < ringSegments; i++) {
          const idx = i * 2;
          const nextIdx = ((i + 1) % ringSegments) * 2;
          
          edges.push([idx, nextIdx]); // bottom ring edge
          edges.push([idx + 1, nextIdx + 1]); // top ring edge
          edges.push([idx, idx + 1]); // vertical strut
        }

        return drawWireframe(vertices, edges);
      }

      if (type === "cone") {
        const r = paramA;
        const h = paramB / 2;
        const ringSegments = 16;
        const vertices: Point3D[] = [{ x: 0, y: h, z: 0 }]; // top tip at index 0
        const edges: number[][] = [];

        for (let i = 0; i < ringSegments; i++) {
          const theta = (i * 2 * Math.PI) / ringSegments;
          vertices.push({ x: r * Math.cos(theta), y: -h, z: r * Math.sin(theta) });
        }

        for (let i = 1; i <= ringSegments; i++) {
          const next = i === ringSegments ? 1 : i + 1;
          edges.push([i, next]); // base circle link
          edges.push([0, i]);    // tip to base link
        }

        return drawWireframe(vertices, edges);
      }

      if (type === "sphere") {
        const r = paramA;
        const ringSegments = 10;
        const rings = 6;
        const vertices: Point3D[] = [];
        const edges: number[][] = [];

        for (let lat = 1; lat < rings; lat++) {
          const phi = (lat * Math.PI) / rings;
          for (let lon = 0; lon < ringSegments; lon++) {
            const theta = (lon * 2 * Math.PI) / ringSegments;
            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = r * Math.cos(phi);
            const z = r * Math.sin(phi) * Math.sin(theta);
            vertices.push({ x, y, z });
          }
        }

        // Add poles
        vertices.push({ x: 0, y: r, z: 0 }); // top pole
        vertices.push({ x: 0, y: -r, z: 0 }); // bottom pole

        const topPoleIdx = vertices.length - 2;
        const bottomPoleIdx = vertices.length - 1;

        // Connections
        for (let lat = 0; lat < rings - 2; lat++) {
          for (let lon = 0; lon < ringSegments; lon++) {
            const idx = lat * ringSegments + lon;
            const nextLon = (lon + 1) % ringSegments;
            const nextIdx = lat * ringSegments + nextLon;
            const belowIdx = (lat + 1) * ringSegments + lon;

            edges.push([idx, nextIdx]); // latitude circle
            edges.push([idx, belowIdx]); // longitude line
          }
        }

        // Connect poles
        for (let lon = 0; lon < ringSegments; lon++) {
          edges.push([topPoleIdx, lon]);
          edges.push([bottomPoleIdx, (rings - 2) * ringSegments + lon]);
        }

        return drawWireframe(vertices, edges, "stroke-emerald-400/80");
      }

      if (type === "vectors" || type === "vector-sum" || type === "vector-dot" || type === "vector-cross" || type === "vector-triple") {
        // Draw 3D coordinate vectors
        const origin = project3D({ x: 0, y: 0, z: 0 });
        const x_axis = project3D({ x: 5, y: 0, z: 0 });
        const y_axis = project3D({ x: 0, y: 5, z: 0 });
        const z_axis = project3D({ x: 0, y: 0, z: 5 });

        // User vectors (e.g., v1 = [3, 2, -1], v2 = [-1, 3, 2])
        const v1_pt = project3D({ x: 3, y: 2, z: -1 });
        const v2_pt = project3D({ x: -2, y: 3, z: 2 });
        const sum_pt = project3D({ x: 1, y: 5, z: 1 }); // v1 + v2

        return (
          <g>
            {/* Axis guides */}
            <line x1={origin.x} y1={origin.y} x2={x_axis.x} y2={x_axis.y} className="stroke-slate-700 stroke-2" />
            <line x1={origin.x} y1={origin.y} x2={y_axis.x} y2={y_axis.y} className="stroke-slate-700 stroke-2" />
            <line x1={origin.x} y1={origin.y} x2={z_axis.x} y2={z_axis.y} className="stroke-slate-700 stroke-2" />
            <text x={x_axis.x} y={x_axis.y} className="fill-slate-500 font-mono text-xxs">X</text>
            <text x={y_axis.x} y={y_axis.y} className="fill-slate-500 font-mono text-xxs">Y</text>
            <text x={z_axis.x} y={z_axis.y} className="fill-slate-500 font-mono text-xxs">Z</text>

            {/* Vector 1 (Emerald) */}
            <line x1={origin.x} y1={origin.y} x2={v1_pt.x} y2={v1_pt.y} className="stroke-emerald-400 stroke-3" />
            <circle cx={v1_pt.x} cy={v1_pt.y} r={4} className="fill-emerald-300" />
            <text x={v1_pt.x + 5} y={v1_pt.y - 5} className="fill-emerald-300 font-mono text-xs font-bold">U [3,2,-1]</text>

            {/* Vector 2 (Purple) */}
            <line x1={origin.x} y1={origin.y} x2={v2_pt.x} y2={v2_pt.y} className="stroke-purple-400 stroke-3" />
            <circle cx={v2_pt.x} cy={v2_pt.y} r={4} className="fill-purple-300" />
            <text x={v2_pt.x + 5} y={v2_pt.y - 5} className="fill-purple-300 font-mono text-xs font-bold">V [-2,3,2]</text>

            {/* Vector Addition sum line (Dashed) */}
            {(type === "vector-sum") && (
              <>
                <line x1={origin.x} y1={origin.y} x2={sum_pt.x} y2={sum_pt.y} className="stroke-rose-400 stroke-3" />
                <line x1={v1_pt.x} y1={v1_pt.y} x2={sum_pt.x} y2={sum_pt.y} className="stroke-purple-400/40 stroke-2 stroke-dashed" />
                <line x1={v2_pt.x} y1={v2_pt.y} x2={sum_pt.x} y2={sum_pt.y} className="stroke-emerald-400/40 stroke-2 stroke-dashed" />
                <circle cx={sum_pt.x} cy={sum_pt.y} r={5} className="fill-rose-400" />
                <text x={sum_pt.x + 5} y={sum_pt.y - 5} className="fill-rose-300 font-mono text-xs font-bold">Resultant U+V [1,5,1]</text>
              </>
            )}

            {/* Visual description of Dot Product */}
            {type === "vector-dot" && (
              <text x={20} y={height - 20} className="fill-slate-400 font-mono text-xs">
                U • V = (3*-2) + (2*3) + (-1*2) = -6 + 6 - 2 = -2 (Slanted apart)
              </text>
            )}

            {/* Visual description of Cross Product */}
            {type === "vector-cross" && (
              <>
                {/* U x V is perpendicular to both */}
                {/* [2*2 - (-1*3), -1*-2 - 3*2, 3*3 - 2*-2] = [7, -4, 13] */}
                {/* Project cross vector scale-down */}
                {(() => {
                  const cross_pt = project3D({ x: 1.4, y: -0.8, z: 2.6 });
                  return (
                    <>
                      <line x1={origin.x} y1={origin.y} x2={cross_pt.x} y2={cross_pt.y} className="stroke-pink-400 stroke-3" />
                      <circle cx={cross_pt.x} cy={cross_pt.y} r={4} className="fill-pink-300" />
                      <text x={cross_pt.x + 5} y={cross_pt.y - 5} className="fill-pink-300 font-mono text-xs font-bold">U × V [7, -4, 13]</text>
                      <text x={20} y={height - 15} className="fill-slate-400 text-xs">
                        This resultant vector stands perfectly perpendicular to the floor spanned by U & V.
                      </text>
                    </>
                  );
                })()}
              </>
            )}
          </g>
        );
      }
    }

    if (level.visualizerType === "differential-curvature") {
      const type = level.visualizerParams.surfaceType || "helix";

      if (type === "helix") {
        // Draw 3D spiral Helix
        const points: Point3D[] = [];
        for (let t = -6; t <= 6; t += 0.2) {
          points.push({
            x: 3 * Math.cos(t),
            y: t,
            z: 3 * Math.sin(t),
          });
        }
        
        const projected = points.map(p => project3D(p, 18));
        return (
          <g>
            {projected.map((p, idx) => {
              if (idx === 0) return null;
              const prev = projected[idx - 1];
              return (
                <line
                  key={idx}
                  x1={prev.x}
                  y1={prev.y}
                  x2={p.x}
                  y2={p.y}
                  className="stroke-emerald-400 stroke-2"
                />
              );
            })}
            <text x={center.x} y={height - 15} textAnchor="middle" className="fill-slate-400 font-mono text-xs">
              r(t) = [cos(t), sin(t), t]
            </text>
          </g>
        );
      }

      // Draw a curved Saddle surface or sphere segment
      if (type === "saddle" || type === "saddle-curvature" || type === "minimal-soap" || type === "covariant-derivative") {
        const resolution = 12;
        const paths: Point3D[][] = [];

        for (let x = -5; x <= 5; x += 10 / resolution) {
          const row: Point3D[] = [];
          for (let y = -5; y <= 5; y += 10 / resolution) {
            // z = x^2 - y^2 (saddle point multiplier modified by slider paramA)
            const factor = paramA * 0.05;
            const z = (x * x - y * y) * factor;
            row.push({ x, y: z, z: y });
          }
          paths.push(row);
        }

        // Draw structural surface grid meshes
        return (
          <g>
            {paths.map((row, rIdx) => (
              <path
                key={`r-${rIdx}`}
                d={`M ${row.map(p => {
                  const pr = project3D(p, 15);
                  return `${pr.x},${pr.y}`;
                }).join(" L ")}`}
                className="stroke-purple-500/40 stroke-1 fill-none"
              />
            ))}
            {/* Draw cross curves */}
            {Array.from({ length: resolution + 1 }).map((_, cIdx) => (
              <path
                key={`c-${cIdx}`}
                d={`M ${paths.map(row => {
                  const pr = project3D(row[cIdx], 15);
                  return `${pr.x},${pr.y}`;
                }).join(" L ")}`}
                className="stroke-emerald-500/30 stroke-1 fill-none"
              />
            ))}
            
            {/* Draw tangent plane at origin */}
            {(() => {
              const pt_c = project3D({ x: 0, y: 0, z: 0 }, 15);
              const normal = project3D({ x: 0, y: 3, z: 0 }, 15);
              return (
                <>
                  <circle cx={pt_c.x} cy={pt_c.y} r={5} className="fill-rose-400" />
                  <line x1={pt_c.x} y1={pt_c.y} x2={normal.x} y2={normal.y} className="stroke-rose-400 stroke-2" />
                  <text x={normal.x + 5} y={normal.y - 5} className="fill-rose-300 font-mono text-xxs font-bold">Normal vector N_p</text>
                  <text x={20} y={height - 20} className="fill-slate-400 text-xs font-mono">
                    Gaussian Curvature K = k₁*k₂ &lt; 0 (Saddle Point)
                  </text>
                </>
              );
            })()}
          </g>
        );
      }

      if (type === "sphere-geodesics" || type === "gauss-bonnet" || type === "parallel-transport") {
        // Draw sphere with a geodesic great circle
        const r = 4.5;
        const vertices: Point3D[] = [];
        const edges: number[][] = [];
        
        // Parallel transport triangle on sphere: North Pole -> Equator -> Equator 90deg -> North Pole
        const p_north = { x: 0, y: r, z: 0 };
        const p_eq1 = { x: r, y: 0, z: 0 };
        const p_eq2 = { x: 0, y: 0, z: r };

        const pt_n = project3D(p_north, 22);
        const pt_eq1 = project3D(p_eq1, 22);
        const pt_eq2 = project3D(p_eq2, 22);

        return (
          <g>
            {/* Sphere backdrop wireframe */}
            <circle cx={center.x} cy={center.y} r={r * 22} className="stroke-slate-700 stroke-1 fill-none" />
            
            {/* Draw spherical triangle */}
            <path d={`M ${pt_n.x},${pt_n.y} Q ${center.x + 30},${center.y + 20} ${pt_eq1.x},${pt_eq1.y}`} className="stroke-purple-400 stroke-3 fill-none" />
            <path d={`M ${pt_eq1.x},${pt_eq1.y} Q ${center.x},${center.y + 50} ${pt_eq2.x},${pt_eq2.y}`} className="stroke-purple-400 stroke-3 fill-none" />
            <path d={`M ${pt_eq2.x},${pt_eq2.y} Q ${center.x - 30},${center.y + 20} ${pt_n.x},${pt_n.y}`} className="stroke-purple-400 stroke-3 fill-none" />

            <circle cx={pt_n.x} cy={pt_n.y} r={5} className="fill-rose-400" />
            <circle cx={pt_eq1.x} cy={pt_eq1.y} r={5} className="fill-rose-400" />
            <circle cx={pt_eq2.x} cy={pt_eq2.y} r={5} className="fill-rose-400" />

            <text x={pt_n.x} y={pt_n.y - 10} textAnchor="middle" className="fill-rose-300 font-mono text-xxs font-bold">90° Corner</text>
            <text x={pt_eq1.x + 10} y={pt_eq1.y + 15} className="fill-rose-300 font-mono text-xxs font-bold">90° Corner</text>
            <text x={pt_eq2.x - 10} y={pt_eq2.y + 15} textAnchor="end" className="fill-rose-300 font-mono text-xxs font-bold">90° Corner</text>

            <text x={center.x} y={height - 20} textAnchor="middle" className="fill-emerald-300 text-xs font-semibold">
              Spherical Triangle: Sum of Angles = 270° &gt; 180°
            </text>
          </g>
        );
      }
    }

    if (level.visualizerType === "algebraic-curve") {
      const type = level.visualizerParams.curveType;

      if (type === "elliptic-curve" || type === "elliptic-group") {
        const a = paramA;
        const b = paramB;

        // Weierstrass cubic: y^2 = x^3 + ax + b => y = +- sqrt(x^3 + ax + b)
        const pointsUpper: string[] = [];
        const pointsLower: string[] = [];

        // Sweep x from -4 to 4
        for (let x = -3.5; x <= 4.5; x += 0.05) {
          const val = x * x * x + a * x + b;
          if (val >= 0) {
            const y = Math.sqrt(val);
            // Scale and center mapping
            const sx = center.x + x * 20;
            const sy_u = center.y - y * 18;
            const sy_l = center.y + y * 18;
            pointsUpper.push(`${sx},${sy_u}`);
            pointsLower.unshift(`${sx},${sy_l}`); // join loops cleanly
          }
        }

        const curvePath = [...pointsUpper, ...pointsLower].join(" L ");

        return (
          <g>
            <line x1={0} y1={center.y} x2={width} y2={center.y} className="stroke-slate-800 stroke-1" />
            <line x1={center.x} y1={0} x2={center.x} y2={height} className="stroke-slate-800 stroke-1" />
            
            {curvePath && (
              <path d={`M ${curvePath}`} className="stroke-indigo-400 stroke-3 fill-none animate-pulse" />
            )}

            {/* Elliptic group law: show point addition tangent or secant lines */}
            {type === "elliptic-group" && (
              <>
                {/* Highlight three points P, Q, and P+Q */}
                {(() => {
                  const xP = -1.2;
                  const xQ = 1.0;
                  const yP = Math.sqrt(xP*xP*xP + a*xP + b) || 0.1;
                  const yQ = Math.sqrt(xQ*xQ*xQ + a*xQ + b) || 0.1;
                  
                  // Projected coords
                  const sP = { x: center.x + xP*20, y: center.y - yP*18 };
                  const sQ = { x: center.x + xQ*20, y: center.y - yQ*18 };

                  // Line through them intersects third point R
                  const xR = 1.8;
                  const yR = -Math.sqrt(xR*xR*xR + a*xR + b) || -0.1;
                  const sR = { x: center.x + xR*20, y: center.y - yR*18 }; // intersection
                  const sSum = { x: center.x + xR*20, y: center.y + yR*18 }; // reflection

                  return (
                    <g>
                      <line x1={sP.x} y1={sP.y} x2={sR.x} y2={sR.y} className="stroke-rose-400 stroke-1 stroke-dashed" />
                      <line x1={sR.x} y1={sR.y} x2={sSum.x} y2={sSum.y} className="stroke-rose-400 stroke-1 stroke-dashed" />
                      
                      <circle cx={sP.x} cy={sP.y} r={5} className="fill-rose-400" />
                      <text x={sP.x} y={sP.y - 8} className="fill-rose-300 font-mono text-xxs font-bold">P</text>
                      
                      <circle cx={sQ.x} cy={sQ.y} r={5} className="fill-rose-400" />
                      <text x={sQ.x} y={sQ.y - 8} className="fill-rose-300 font-mono text-xxs font-bold">Q</text>
                      
                      <circle cx={sSum.x} cy={sSum.y} r={5} className="fill-emerald-400" />
                      <text x={sSum.x + 8} y={sSum.y + 5} className="fill-emerald-300 font-mono text-xs font-bold">P + Q</text>
                    </g>
                  );
                })()}
              </>
            )}

            <text x={20} y={height - 20} className="fill-slate-400 font-mono text-xs">
              y² = x³ + ({a.toFixed(1)})x + ({b.toFixed(1)})
            </text>
          </g>
        );
      }

      if (type === "cusp-node") {
        // Singularities: Cusp curve (y^2 = x^3) or Node curve (y^2 = x^3 + x^2)
        const pointsUpper: string[] = [];
        const pointsLower: string[] = [];
        for (let x = 0; x <= 4.0; x += 0.05) {
          const y = Math.sqrt(x * x * x);
          pointsUpper.push(`${center.x + x * 25},${center.y - y * 20}`);
          pointsLower.unshift(`${center.x + x * 25},${center.y + y * 20}`);
        }
        return (
          <g>
            <path d={`M ${[...pointsUpper, ...pointsLower].join(" L ")}`} className="stroke-indigo-400 stroke-3 fill-none" />
            <circle cx={center.x} cy={center.y} r={6} className="fill-rose-400 animate-ping" />
            <circle cx={center.x} cy={center.y} r={4} className="fill-rose-500" />
            <text x={center.x - 10} y={center.y - 12} textAnchor="end" className="fill-rose-300 font-mono text-xs font-bold">Cusp Singularity (0,0)</text>
          </g>
        );
      }

      if (type === "bezout") {
        // Circle and parabola crossings
        return (
          <g>
            {drawGrid()}
            {/* Circle */}
            <circle cx={center.x} cy={center.y} r={60} className="stroke-purple-400 stroke-2 fill-none" />
            {/* Parabola */}
            <path d={`M ${center.x - 90},${center.y - 70} Q ${center.x + 90},${center.y} ${center.x - 90},${center.y + 70}`} className="stroke-emerald-400 stroke-2 fill-none" />
            {/* Intersections */}
            {[[center.x - 45, center.y - 40], [center.x - 45, center.y + 40]].map((pt, i) => (
              <g key={i}>
                <circle cx={pt[0]} cy={pt[1]} r={6} className="fill-rose-400/40 animate-pulse" />
                <circle cx={pt[0]} cy={pt[1]} r={4} className="fill-rose-500" />
              </g>
            ))}
            <text x={center.x} y={height - 20} textAnchor="middle" className="fill-slate-400 text-xs font-mono">
              Intersections (Bézout's Theorem)
            </text>
          </g>
        );
      }

      // Default algebraic illustration
      return (
        <g>
          <path d={`M ${center.x - 80},${center.y + 40} Q ${center.x},${center.y - 80} ${center.x + 80},${center.y + 40}`} className="stroke-indigo-400 stroke-2 fill-none" />
          <text x={center.x} y={center.y + 70} textAnchor="middle" className="fill-slate-300 text-xs">
            Variety zero sets
          </text>
        </g>
      );
    }

    if (level.visualizerType === "non-euclidean") {
      const type = level.visualizerParams.spaces;

      if (type === "poincare-disk" || type === "hyperbolic-triangle" || type === "hyperbolic-lines") {
        const rDisk = 110;
        return (
          <g>
            {/* Outer boundary represented as infinity */}
            <circle cx={center.x} cy={center.y} r={rDisk} className="stroke-indigo-400 stroke-3 fill-indigo-950/20" />
            
            {/* Hyperbolic straight geodesic lines: circular arcs meeting boundary at 90 degrees */}
            <path d={`M ${center.x - rDisk} ${center.y} A ${rDisk} ${rDisk} 0 0 0 ${center.x} ${center.y + rDisk}`} className="stroke-emerald-400 stroke-2 fill-none" />
            <path d={`M ${center.x + rDisk} ${center.y} A ${rDisk} ${rDisk} 0 0 1 ${center.x} ${center.y - rDisk}`} className="stroke-emerald-400 stroke-2 fill-none" />
            <path d={`M ${center.x - rDisk * 0.7} ${center.y - rDisk * 0.7} Q ${center.x} ${center.y} ${center.x + rDisk * 0.7} ${center.y + rDisk * 0.7}`} className="stroke-emerald-400 stroke-1 fill-none" />

            {/* Hyperbolic Triangle */}
            {type === "hyperbolic-triangle" && (
              <path d={`M ${center.x - 40} ${center.y - 20} Q ${center.x} ${center.y - 50} ${center.x + 40} ${center.y - 25} Q ${center.x + 10} ${center.y + 35} ${center.x - 40} ${center.y - 20}`} className="stroke-purple-400 stroke-3 fill-purple-500/10" />
            )}

            <text x={center.x} y={center.y} textAnchor="middle" className="fill-slate-500 text-xxs font-mono">Poincaré Boundary (Infinity)</text>
            <text x={center.x} y={height - 15} textAnchor="middle" className="fill-slate-300 text-xs font-semibold">
              {type === "hyperbolic-triangle" ? "Hyperbolic Triangle: Angles sum < 180°" : "Hyperbolic Geodesics"}
            </text>
          </g>
        );
      }

      if (type === "half-plane") {
        return (
          <g>
            <line x1={10} y1={height - 40} x2={width - 10} y2={height - 40} className="stroke-indigo-400 stroke-3" />
            <text x={width - 20} y={height - 20} textAnchor="end" className="fill-indigo-300 font-mono text-xs">Boundary at Infinity (y=0)</text>
            
            {/* Geodesics are semicircles centered on boundary */}
            <path d={`M ${center.x - 70} ${height - 40} A 70 70 0 0 1 ${center.x + 70} ${height - 40}`} className="stroke-emerald-400 stroke-2 fill-none" />
            <path d={`M ${center.x - 30} ${height - 40} A 30 30 0 0 1 ${center.x + 30} ${height - 40}`} className="stroke-emerald-400 stroke-2 fill-none" />
            <line x1={center.x} y1={20} x2={center.x} y2={height - 40} className="stroke-emerald-400 stroke-2" />
          </g>
        );
      }

      return (
        <g>
          <circle cx={center.x} cy={center.y} r={80} className="stroke-indigo-400/70 stroke-2 fill-none" />
          <text x={center.x} y={center.y} textAnchor="middle" className="fill-slate-300 text-xs">Non-Euclidean Curvatures</text>
        </g>
      );
    }

    return (
      <g>
        <rect x={20} y={20} width={width - 40} height={height - 40} className="stroke-slate-800 fill-slate-900/40" />
        <text x={center.x} y={center.y} textAnchor="middle" className="fill-slate-400">Visualizer Standby</text>
      </g>
    );
  };

  return (
    <div id={`visualizer-card-${level.id}`} className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md shadow-2xl flex flex-col justify-between h-full">
      <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 mb-4 gap-2">
        <div className="flex items-center gap-2">
          <Activity className="text-emerald-400 w-5 h-5 animate-pulse" />
          <span className="text-sm font-semibold text-slate-200 tracking-wide">Interactive Geometry Engine</span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Flat vs 3D Interactive toggle button */}
          <button
            onClick={() => setIs3DMode(!is3DMode)}
            className={`px-2 py-1 text-[10px] font-mono font-bold rounded-md transition-all ${
              is3DMode 
                ? "bg-blue-500/10 text-blue-400 border border-blue-500/30 hover:bg-blue-500/20 shadow-[0_0_8px_rgba(59,130,246,0.1)]" 
                : "bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-800/80 hover:text-slate-300"
            }`}
            title="Toggle between flat 2D maps and fully interactable 3D WebGL space"
            id={`toggle-3d-btn-${level.id}`}
          >
            {is3DMode ? "🔌 3D WebGL Mode" : "🖥️ Flat 2D Mode"}
          </button>

          <button
            onClick={handleReset}
            className="p-1 text-slate-400 hover:text-emerald-400 hover:bg-slate-800/30 rounded border border-transparent hover:border-slate-800 transition-colors"
            title="Reset Visualizer"
            id={`reset-btn-${level.id}`}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Viewport display */}
      <div className="flex-grow flex items-center justify-center bg-slate-950/80 rounded-xl overflow-hidden relative border border-slate-900 shadow-inner p-2 min-h-[260px]">
        {is3DMode ? (
          <ThreeDCanvas
            level={level}
            paramA={paramA}
            paramB={paramB}
            paramC={paramC}
          />
        ) : (
          <>
            <svg
              viewBox="0 0 350 300"
              className="w-full h-auto max-h-[300px]"
              xmlns="http://www.w3.org/2000/svg"
            >
              {renderGraphics()}
            </svg>

            {/* 3D rotation hint */}
            {level.visualizerType === "3d-solid" && (
              <div className="absolute top-2 right-2 bg-slate-900/90 text-[10px] text-slate-400 font-mono px-2 py-1 rounded border border-slate-800 pointer-events-none">
                Y: {yaw}° P: {pitch}°
              </div>
            )}
          </>
        )}
      </div>

      {/* Sliders Control Board */}
      <div className="mt-4 pt-4 border-t border-slate-800/60 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1">
          <Sliders className="w-3 h-3 text-slate-400" />
          <span>PARAMETER CONTROLS</span>
        </div>

        {/* Level specific sliders */}
        {level.visualizerType === "2d-shape" && (
          <>
            {level.visualizerParams.shape === "square" && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-mono text-slate-300 w-24">Side s: {paramA.toFixed(1)}</span>
                <input
                  type="range"
                  min="2"
                  max="10"
                  step="0.5"
                  value={paramA}
                  onChange={(e) => setParamA(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                  id="param-slider-a"
                />
              </div>
            )}
            {level.visualizerParams.shape === "rectangle" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-mono text-slate-300 w-24">Width: {paramA.toFixed(1)}</span>
                  <input
                    type="range"
                    min="3"
                    max="15"
                    step="0.5"
                    value={paramA}
                    onChange={(e) => setParamA(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                    id="param-slider-a"
                  />
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-mono text-slate-300 w-24">Height: {paramB.toFixed(1)}</span>
                  <input
                    type="range"
                    min="3"
                    max="15"
                    step="0.5"
                    value={paramB}
                    onChange={(e) => setParamB(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                    id="param-slider-b"
                  />
                </div>
              </div>
            )}
            {(level.visualizerParams.shape === "circle" || level.visualizerParams.shape === "circle-angle" || level.visualizerParams.shape === "thales-circle") && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-mono text-slate-300 w-24">Radius r: {paramA.toFixed(1)}</span>
                  <input
                    type="range"
                    min="2"
                    max="8"
                    step="0.5"
                    value={paramA}
                    onChange={(e) => setParamA(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                    id="param-slider-a"
                  />
                </div>
                {level.visualizerParams.shape === "circle-angle" && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-mono text-slate-300 w-24">θ (Central): {paramB.toFixed(0)}°</span>
                    <input
                      type="range"
                      min="10"
                      max="170"
                      step="5"
                      value={paramB}
                      onChange={(e) => setParamB(parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                      id="param-slider-b"
                    />
                  </div>
                )}
              </div>
            )}
            {(level.visualizerParams.shape === "triangle" || level.visualizerParams.shape === "right-triangle" || level.visualizerParams.shape === "parallelogram") && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-mono text-slate-300 w-24">Base/Side A: {paramA.toFixed(1)}</span>
                  <input
                    type="range"
                    min="3"
                    max="15"
                    step="0.5"
                    value={paramA}
                    onChange={(e) => setParamA(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                    id="param-slider-a"
                  />
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-mono text-slate-300 w-24">Height/Side B: {paramB.toFixed(1)}</span>
                  <input
                    type="range"
                    min="2"
                    max="10"
                    step="0.5"
                    value={paramB}
                    onChange={(e) => setParamB(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                    id="param-slider-b"
                  />
                </div>
              </div>
            )}
            {level.visualizerParams.shape === "trapezoid" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-mono text-slate-300 w-24">Base A: {paramA.toFixed(1)}</span>
                  <input
                    type="range"
                    min="3"
                    max="10"
                    step="0.5"
                    value={paramA}
                    onChange={(e) => setParamA(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                    id="param-slider-a"
                  />
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-mono text-slate-300 w-24">Base B: {paramB.toFixed(1)}</span>
                  <input
                    type="range"
                    min="4"
                    max="15"
                    step="0.5"
                    value={paramB}
                    onChange={(e) => setParamB(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                    id="param-slider-b"
                  />
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-mono text-slate-300 w-24">Height h: {paramC.toFixed(1)}</span>
                  <input
                    type="range"
                    min="2"
                    max="8"
                    step="0.5"
                    value={paramC}
                    onChange={(e) => setParamC(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                    id="param-slider-c"
                  />
                </div>
              </div>
            )}
            {level.visualizerParams.shape === "similar-triangles" && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-mono text-slate-300 w-24">Scale factor: {paramA.toFixed(1)}x</span>
                <input
                  type="range"
                  min="1"
                  max="3"
                  step="0.2"
                  value={paramA}
                  onChange={(e) => setParamA(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                  id="param-slider-a"
                />
              </div>
            )}
            {level.visualizerParams.shape === "trig-unit-circle" && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-mono text-slate-300 w-24">θ angle: {paramC.toFixed(0)}°</span>
                <input
                  type="range"
                  min="0"
                  max="360"
                  step="5"
                  value={paramC}
                  onChange={(e) => setParamC(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                  id="param-slider-c"
                />
              </div>
            )}
            {level.visualizerParams.shape === "cyclic-quad" && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-mono text-slate-300 w-24">θ angle: {paramA.toFixed(0)}°</span>
                <input
                  type="range"
                  min="10"
                  max="170"
                  step="5"
                  value={paramA}
                  onChange={(e) => setParamA(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                  id="param-slider-a"
                />
              </div>
            )}
          </>
        )}

        {level.visualizerType === "conic-section" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-mono text-slate-300 w-24">Parameter a: {paramA.toFixed(1)}</span>
              <input
                type="range"
                min="1"
                max="8"
                step="0.2"
                value={paramA}
                onChange={(e) => setParamA(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-400"
                id="param-slider-a"
              />
            </div>
            {level.visualizerParams.conicType !== "parabola" && level.visualizerParams.conicType !== "parabola-directrix" && level.visualizerParams.conicType !== "overview" && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-mono text-slate-300 w-24">Parameter b: {paramB.toFixed(1)}</span>
                <input
                  type="range"
                  min="1"
                  max="8"
                  step="0.2"
                  value={paramB}
                  onChange={(e) => setParamB(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-400"
                  id="param-slider-b"
                />
              </div>
            )}
            {level.visualizerParams.coordinateSystem === "polar" && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-mono text-slate-300 w-24">θ Angle: {paramC.toFixed(0)}°</span>
                <input
                  type="range"
                  min="0"
                  max="360"
                  step="5"
                  value={paramC}
                  onChange={(e) => setParamC(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-400"
                  id="param-slider-c"
                />
              </div>
            )}
          </div>
        )}

        {level.visualizerType === "3d-solid" && (
          <div className="space-y-2">
            {/* Common 3D orbit controls */}
            <div className="grid grid-cols-2 gap-4 pb-2 border-b border-slate-800/40">
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">YAW ROTATION: {yaw}°</label>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  step="5"
                  value={yaw}
                  onChange={(e) => setYaw(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
                  id="yaw-slider"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">PITCH ROTATION: {pitch}°</label>
                <input
                  type="range"
                  min="-90"
                  max="90"
                  step="5"
                  value={pitch}
                  onChange={(e) => setPitch(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
                  id="pitch-slider"
                />
              </div>
            </div>

            {/* Dimensional controls */}
            {level.visualizerParams.solidType && (level.visualizerParams.solidType === "cylinder" || level.visualizerParams.solidType === "cone") && (
              <>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-mono text-slate-300 w-24">Radius: {paramA.toFixed(1)}</span>
                  <input
                    type="range"
                    min="1"
                    max="6"
                    step="0.2"
                    value={paramA}
                    onChange={(e) => setParamA(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
                    id="param-slider-a"
                  />
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-mono text-slate-300 w-24">Height: {paramB.toFixed(1)}</span>
                  <input
                    type="range"
                    min="3"
                    max="10"
                    step="0.5"
                    value={paramB}
                    onChange={(e) => setParamB(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
                    id="param-slider-b"
                  />
                </div>
              </>
            )}
            {level.visualizerParams.solidType && level.visualizerParams.solidType === "sphere" && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-mono text-slate-300 w-24">Radius: {paramA.toFixed(1)}</span>
                <input
                  type="range"
                  min="2"
                  max="6"
                  step="0.2"
                  value={paramA}
                  onChange={(e) => setParamA(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
                  id="param-slider-a"
                />
              </div>
            )}
          </div>
        )}

        {level.visualizerType === "differential-curvature" && (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-4 pb-2 border-b border-slate-800/40">
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">YAW ROTATION: {yaw}°</label>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  step="5"
                  value={yaw}
                  onChange={(e) => setYaw(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-pink-400"
                  id="yaw-slider-diff"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">PITCH ROTATION: {pitch}°</label>
                <input
                  type="range"
                  min="-90"
                  max="90"
                  step="5"
                  value={pitch}
                  onChange={(e) => setPitch(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-pink-400"
                  id="pitch-slider-diff"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-mono text-slate-300 w-24">Saddle/Scale: {paramA.toFixed(1)}</span>
              <input
                type="range"
                min="0.5"
                max="4"
                step="0.2"
                value={paramA}
                onChange={(e) => setParamA(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-pink-400"
                id="param-slider-diff-a"
              />
            </div>
          </div>
        )}

        {level.visualizerType === "algebraic-curve" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-mono text-slate-300 w-24">Weierstrass a: {paramA.toFixed(1)}</span>
              <input
                type="range"
                min="-4"
                max="3"
                step="0.2"
                value={paramA}
                onChange={(e) => setParamA(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                id="param-slider-alg-a"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-mono text-slate-300 w-24">Weierstrass b: {paramB.toFixed(1)}</span>
              <input
                type="range"
                min="-3"
                max="6"
                step="0.2"
                value={paramB}
                onChange={(e) => setParamB(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                id="param-slider-alg-b"
              />
            </div>
          </div>
        )}

        {level.visualizerType === "non-euclidean" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-mono text-slate-300 w-24">Poincaré Zoom: {paramA.toFixed(2)}</span>
              <input
                type="range"
                min="0.1"
                max="0.9"
                step="0.05"
                value={paramA}
                onChange={(e) => setParamA(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-400"
                id="param-slider-non-a"
              />
            </div>
          </div>
        )}

        <p className="text-[10px] text-slate-500 font-mono text-center tracking-wider">
          📐 DRAG SLIDERS TO LIVE BEND THE GEOMETRY 📐
        </p>
      </div>
    </div>
  );
}
