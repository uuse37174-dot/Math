import React, { useState, useEffect } from "react";
import { levels, milestones, getLevelById } from "./data/levels";
import LevelSelector from "./components/LevelSelector";
import LessonPanel from "./components/LessonPanel";
import GeometryVisualizer from "./components/GeometryVisualizer";
import AIOracle from "./components/AIOracle";
import PythonConsole from "./components/PythonConsole";
import { 
  GraduationCap, 
  Trophy, 
  Zap, 
  Unlock, 
  Lock, 
  Sparkles, 
  CheckCircle2, 
  Info, 
  BookOpen,
  X,
  Terminal,
  Download
} from "lucide-react";

export default function App() {
  // State variables backed by localStorage for durable persistence
  const [currentLevelId, setCurrentLevelId] = useState<number>(() => {
    const saved = localStorage.getItem("geometry_current_level_id");
    return saved ? parseInt(saved, 10) : 1;
  });

  const [completedLevelIds, setCompletedLevelIds] = useState<number[]>(() => {
    const saved = localStorage.getItem("geometry_completed_levels");
    return saved ? JSON.parse(saved) : [];
  });

  const [sandboxUnlocked, setSandboxUnlocked] = useState<boolean>(() => {
    const saved = localStorage.getItem("geometry_sandbox_unlocked");
    return saved === "true";
  });

  const [showWelcomeModal, setShowWelcomeModal] = useState<boolean>(() => {
    const saved = localStorage.getItem("geometry_welcome_dismissed");
    return saved !== "true";
  });

  // PWA Installation States
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBadge, setShowInstallBadge] = useState<boolean>(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);
  const [showIosInstructions, setShowIosInstructions] = useState<boolean>(false);

  // Track coordinates of sliders for local Python simulation console
  const [paramA, setParamA] = useState<number>(1);
  const [paramB, setParamB] = useState<number>(1);
  const [paramC, setParamC] = useState<number>(0);
  const [activeRightTab, setActiveRightTab] = useState<"oracle" | "python">("oracle");

  const handleParamsChange = (a: number, b: number, c: number) => {
    setParamA(a);
    setParamB(b);
    setParamC(c);
  };

  // Save changes to localStorage on state updates
  useEffect(() => {
    localStorage.setItem("geometry_current_level_id", currentLevelId.toString());
  }, [currentLevelId]);

  useEffect(() => {
    localStorage.setItem("geometry_completed_levels", JSON.stringify(completedLevelIds));
  }, [completedLevelIds]);

  useEffect(() => {
    localStorage.setItem("geometry_sandbox_unlocked", sandboxUnlocked ? "true" : "false");
  }, [sandboxUnlocked]);

  // Hook to detect install prompt and standalone status
  useEffect(() => {
    // Check if running as PWA
    const runningStandalone = window.matchMedia('(display-mode: standalone)').matches || 
                             (navigator as any).standalone === true;
    setIsStandalone(runningStandalone);

    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent browser's default prompt
      e.preventDefault();
      // Store the event so it can be triggered on user action
      setDeferredPrompt(e);
      setShowInstallBadge(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    window.addEventListener("appinstalled", () => {
      setDeferredPrompt(null);
      setShowInstallBadge(false);
      setIsStandalone(true);
      console.log("Progressive Web App has been installed on the system.");
    });

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallPWA = async () => {
    if (!deferredPrompt) return;
    // Show the native browser installation confirmation prompt
    deferredPrompt.prompt();
    // Await the user's interaction
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`PWA user selection choice outcome: ${outcome}`);
    // Clear prompt state
    setDeferredPrompt(null);
    setShowInstallBadge(false);
  };

  // Handle Level selection
  const handleSelectLevel = (levelId: number) => {
    setCurrentLevelId(levelId);
  };

  // Handle successful completion of a level challenge
  const handleLevelCompleted = (levelId: number) => {
    if (!completedLevelIds.includes(levelId)) {
      const updated = [...completedLevelIds, levelId];
      setCompletedLevelIds(updated);

      // Auto-advance to the next level if not at level 100 and next level is locked
      if (levelId < 100) {
        // If the next level is not already completed, set it as active after a small celebratory delay
        setTimeout(() => {
          setCurrentLevelId(levelId + 1);
        }, 1500);
      }
    }
  };

  // Reset all user learning stats
  const handleResetProgress = () => {
    if (window.confirm("Are you sure you want to reset your learning journey? This will lock levels and clear completed proofs.")) {
      setCompletedLevelIds([]);
      setCurrentLevelId(1);
      setSandboxUnlocked(false);
      localStorage.removeItem("geometry_completed_levels");
      localStorage.removeItem("geometry_current_level_id");
      localStorage.removeItem("geometry_sandbox_unlocked");
    }
  };

  // Dismiss welcome modal
  const handleDismissWelcome = () => {
    setShowWelcomeModal(false);
    localStorage.setItem("geometry_welcome_dismissed", "true");
  };

  // Determine current active level object
  const activeLevel = getLevelById(currentLevelId);

  // Calculate Academic Rank based on completed level count
  const getAcademicRank = (completedCount: number) => {
    if (completedCount >= 100) return { title: "Absolute Geometric Oracle 👑", style: "text-amber-400 border-amber-400/30 bg-amber-500/5" };
    if (completedCount >= 85) return { title: "Algebraic Variety Master 🌀", style: "text-orange-400 border-orange-400/30 bg-orange-500/5" };
    if (completedCount >= 65) return { title: "Differential Manifold Architect 🌌", style: "text-pink-400 border-pink-400/30 bg-pink-500/5" };
    if (completedCount >= 45) return { title: "Curvature Navigator 📈", style: "text-purple-400 border-purple-400/30 bg-purple-500/5" };
    if (completedCount >= 25) return { title: "Solid Projectionist 🧊", style: "text-blue-400 border-blue-400/30 bg-blue-500/5" };
    if (completedCount >= 10) return { title: "Cartesian Mapping Pilot 🗺️", style: "text-teal-400 border-teal-400/30 bg-teal-500/5" };
    return { title: "Euclidean Novice 🌱", style: "text-emerald-400 border-emerald-400/30 bg-emerald-500/5" };
  };

  const currentRank = getAcademicRank(completedLevelIds.length);
  const completionPercentage = Math.round((completedLevelIds.length / 100) * 100);

  return (
    <div id="main-academy-root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans relative antialiased selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Dynamic starry background layer */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.07),rgba(255,255,255,0))] pointer-events-none" />

      {/* Main Header navigation */}
      <header id="academy-navbar" className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* App title logo */}
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-emerald-400 to-teal-500 p-2.5 rounded-xl shadow-lg shadow-emerald-500/10">
              <GraduationCap className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-100 tracking-tight uppercase">Geometry Academy</h1>
                <span className="text-[10px] font-mono font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-1.5 py-0.5 rounded">ADVANCED</span>
              </div>
              <p className="text-xs text-slate-400 font-medium">A rigorous dynamic journey from standard polygons to college differential manifolds</p>
            </div>
          </div>

          {/* User Scoreboard & Sandbox Toggle board */}
          <div className="flex flex-wrap items-center gap-4 bg-slate-900/40 border border-slate-900 px-4 py-2.5 rounded-2xl backdrop-blur-sm">
            
            {/* Learning progress meter */}
            <div className="flex flex-col gap-1 pr-4 border-r border-slate-800">
              <div className="flex items-center justify-between gap-6">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">Overall Progress</span>
                <span className="text-xs font-mono font-bold text-emerald-400">{completedLevelIds.length}/100 Completed</span>
              </div>
              <div className="w-40 h-1.5 bg-slate-950 border border-slate-800 rounded-full overflow-hidden mt-1">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500 ease-out"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
            </div>

            {/* Academic rank badge */}
            <div className="flex flex-col gap-0.5 pr-4 border-r border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">Academic Rank</span>
              <span className={`text-[11px] font-bold border px-2 py-0.5 rounded-lg ${currentRank.style}`}>
                {currentRank.title}
              </span>
            </div>

            {/* Sandbox mode toggle */}
            <div className="flex items-center gap-2">
              <div className="flex flex-col">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">Sandbox Mode</span>
                <span className="text-[9px] text-slate-500">Unlocks all 100 levels</span>
              </div>
              <button
                onClick={() => setSandboxUnlocked(!sandboxUnlocked)}
                className={`p-1.5 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                  sandboxUnlocked 
                    ? "bg-amber-500/10 border-amber-500/40 text-amber-300 shadow-md shadow-amber-500/5"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
                title="Toggle Sandbox mode to explore any level instantly without progression lock"
                id="sandbox-toggle-btn"
              >
                {sandboxUnlocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                <span className="text-xs font-mono font-semibold">{sandboxUnlocked ? "ON" : "OFF"}</span>
              </button>
            </div>

            {/* PWA Install Button */}
            {!isStandalone && (
              <div className="relative">
                <button
                  onClick={() => {
                    if (deferredPrompt) {
                      handleInstallPWA();
                    } else {
                      setShowIosInstructions(!showIosInstructions);
                    }
                  }}
                  className={`text-[10px] font-bold font-mono px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border ${
                    showInstallBadge
                      ? "bg-emerald-500 hover:bg-emerald-600 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/10 animate-pulse"
                      : "bg-slate-950 hover:bg-slate-900 text-slate-300 border-slate-850"
                  }`}
                  title="Install Application as an Offline App"
                  id="pwa-install-header-btn"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>INSTALL APP</span>
                </button>

                {/* Mobile / iOS Info Popup */}
                {showIosInstructions && (
                  <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-800 p-3 rounded-xl shadow-2xl text-[11px] text-slate-300 z-50 leading-relaxed space-y-2 animate-fadeIn" id="pwa-instruction-popover">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-1.5 mb-1.5">
                      <span className="font-bold text-emerald-400 uppercase tracking-wide">PWA Installation</span>
                      <button onClick={() => setShowIosInstructions(false)} className="text-slate-500 hover:text-slate-300" id="close-pwa-popover">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <p>To add this academy directly onto your device home screen:</p>
                    <ul className="list-disc list-inside space-y-1 text-slate-400">
                      <li><strong className="text-slate-200">iOS (Safari):</strong> Tap the <span className="font-bold">Share</span> button, then choose <strong className="text-slate-200">"Add to Home Screen"</strong>.</li>
                      <li><strong className="text-slate-200">Android / Chrome:</strong> Tap the browser menu (<strong className="text-slate-200">⋮</strong>) and click <strong className="text-slate-200">"Install app"</strong>.</li>
                    </ul>
                    <p className="text-[10px] text-slate-500 italic border-t border-slate-800/60 pt-1.5">Supports 100% offline math study!</p>
                  </div>
                )}
              </div>
            )}

            {/* Reset Progress Button */}
            <button
              onClick={handleResetProgress}
              className="text-[10px] text-slate-500 hover:text-rose-400 hover:bg-rose-500/5 border border-transparent hover:border-rose-500/20 px-2 py-1.5 rounded-lg transition-all font-mono ml-1 cursor-pointer"
              title="Reset all proofs"
              id="reset-progress-btn"
            >
              RESET
            </button>
          </div>

        </div>
      </header>

      {/* Welcome popup modal overlay */}
      {showWelcomeModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-xl w-full shadow-2xl relative">
            <button 
              onClick={handleDismissWelcome}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-100 p-1 rounded-lg"
              id="dismiss-welcome-x"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded-xl">
                <Sparkles className="w-6 h-6 text-emerald-400 animate-pulse" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">Welcome to Advanced Geometry Academy</h3>
                <p className="text-xs text-slate-400">Your interactive mathematical companion</p>
              </div>
            </div>

            <div className="space-y-4 text-xs text-slate-300 leading-relaxed mb-6">
              <p>
                We have constructed a highly structured curriculum consisting of exactly <strong className="text-emerald-400">100 levels</strong> taking you sequentially from simple geometric shapes to graduate-level mathematics.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800/60">
                  <span className="font-bold text-slate-100 block mb-1">📐 Interactive Vector Simulations</span>
                  Study geometric changes by sliding parameter values and observing dimensions, vectors, curved surfaces, and elliptic varieties change live.
                </div>
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800/60">
                  <span className="font-bold text-slate-100 block mb-1">🔮 AI Geometry Oracle</span>
                  Stuck? Chat with our AI Geometry Oracle powered by Gemini. Ask for physical analogies, step-by-step math proofs, or higher-dimensional ties.
                </div>
              </div>

              <p className="text-slate-400 bg-slate-950/50 p-2 rounded-xl text-[11px] border border-slate-900 flex items-center gap-2">
                <Info className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>You can enable <strong className="text-amber-400 font-semibold">Sandbox Mode</strong> in the header at any time to instantly skip ahead to algebraic or non-euclidean milestones.</span>
              </p>
            </div>

            <button
              onClick={handleDismissWelcome}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3 rounded-2xl text-xs transition-all tracking-wider uppercase cursor-pointer"
              id="dismiss-welcome-btn"
            >
              Enter the Academy
            </button>
          </div>
        </div>
      )}

      {/* Main App grid Container */}
      <main className="flex-grow px-4 py-6 md:px-8 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start relative z-10">
        
        {/* Left Column: Full timeline of levels (1 to 100) grouped by Milestones */}
        <section className="lg:col-span-4 h-full" aria-label="Curriculum Map">
          <LevelSelector
            levels={levels}
            milestones={milestones}
            currentLevelId={currentLevelId}
            completedLevelIds={completedLevelIds}
            sandboxUnlocked={sandboxUnlocked}
            onSelectLevel={handleSelectLevel}
          />
        </section>

        {/* Middle Column: Current Lesson & Challenge Quiz Box */}
        <section className="lg:col-span-4 h-full" aria-label="Current Lesson">
          <LessonPanel
            level={activeLevel}
            isUnlocked={
              currentLevelId === 1 ||
              completedLevelIds.includes(currentLevelId) ||
              completedLevelIds.includes(currentLevelId - 1) ||
              sandboxUnlocked
            }
            onLevelCompleted={handleLevelCompleted}
          />
        </section>

        {/* Right Column: Visualizer SVG & AI Oracle Tutor Chat */}
        <section className="lg:col-span-4 flex flex-col gap-4 h-full" aria-label="Interactive visualizer and AI tutor">
          
          {/* Active SVG Parametric simulation visualizer */}
          <div className="h-auto">
            <GeometryVisualizer level={activeLevel} onParamsChanged={handleParamsChange} />
          </div>

          {/* AI Oracle & Python scientific connection tabs switcher */}
          <div className="h-auto flex flex-col gap-3">
            <div className="flex bg-slate-950/80 p-1 rounded-xl border border-slate-800/40 shrink-0" id="oracle-python-tabs">
              <button
                onClick={() => setActiveRightTab("oracle")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-[11px] font-mono font-bold rounded-lg transition-all cursor-pointer ${
                  activeRightTab === "oracle"
                    ? "bg-amber-500/10 border border-amber-500/30 text-amber-400"
                    : "text-slate-500 hover:text-slate-300 border border-transparent"
                }`}
                id="tab-oracle"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>🧙‍♂️ Tutor Oracle</span>
              </button>
              <button
                onClick={() => setActiveRightTab("python")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-[11px] font-mono font-bold rounded-lg transition-all cursor-pointer ${
                  activeRightTab === "python"
                    ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                    : "text-slate-500 hover:text-slate-300 border border-transparent"
                }`}
                id="tab-python"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>🐍 Python Connection</span>
              </button>
            </div>

            <div className="relative">
              {activeRightTab === "oracle" ? (
                <AIOracle level={activeLevel} />
              ) : (
                <PythonConsole 
                  level={activeLevel} 
                  paramA={paramA} 
                  paramB={paramB} 
                  paramC={paramC} 
                />
              )}
            </div>
          </div>

        </section>

      </main>

      {/* Simple visual signature footer */}
      <footer className="border-t border-slate-950 py-4 mt-8 bg-slate-950/60 relative z-10 text-center text-[10px] text-slate-600 font-mono tracking-wider">
        <span>📐 CRAFTED FOR VISUAL MATHEMATICAL EXCELLENCE — 100 GEOMETRIC LEVELS 📐</span>
      </footer>

    </div>
  );
}
