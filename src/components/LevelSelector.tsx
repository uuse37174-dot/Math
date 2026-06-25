import React from "react";
import { Level, Milestone } from "../types";
import { Lock, CheckCircle2, ChevronRight, Compass, Award } from "lucide-react";

interface LevelSelectorProps {
  levels: Level[];
  milestones: Milestone[];
  currentLevelId: number;
  completedLevelIds: number[];
  sandboxUnlocked: boolean;
  onSelectLevel: (levelId: number) => void;
}

export default function LevelSelector({
  levels,
  milestones,
  currentLevelId,
  completedLevelIds,
  sandboxUnlocked,
  onSelectLevel,
}: LevelSelectorProps) {
  const [selectedMilestoneId, setSelectedMilestoneId] = React.useState<number>(1);

  // Filter levels for the currently selected milestone
  const currentMilestone = milestones.find((m) => m.id === selectedMilestoneId) || milestones[0];
  const filteredLevels = levels.filter(
    (l) => l.id >= currentMilestone.levelRange[0] && l.id <= currentMilestone.levelRange[1]
  );

  return (
    <div id="level-selector-panel" className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 backdrop-blur-md shadow-2xl flex flex-col gap-4 h-full">
      {/* Milestone Tabs Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-slate-400 text-xs font-mono uppercase tracking-widest border-b border-slate-800 pb-2">
          <Compass className="w-4 h-4 text-emerald-400" />
          <span>GEOMETRIC PROGRESSION ROADMAP</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2 mt-2">
          {milestones.map((ms) => {
            const isSelected = ms.id === selectedMilestoneId;
            const isCompleted = levels
              .filter((l) => l.id >= ms.levelRange[0] && l.id <= ms.levelRange[1])
              .every((l) => completedLevelIds.includes(l.id));

            return (
              <button
                key={ms.id}
                onClick={() => setSelectedMilestoneId(ms.id)}
                className={`relative px-2 py-2 rounded-xl text-left border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-slate-950 border-emerald-500/50 shadow-lg shadow-emerald-500/5"
                    : "bg-slate-950/40 border-slate-800/60 hover:bg-slate-900/80"
                }`}
                id={`milestone-tab-${ms.id}`}
              >
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wide">
                  Milestone {ms.id}
                </div>
                <div className="text-xs font-semibold text-slate-300 truncate mt-0.5">
                  {ms.title}
                </div>
                {/* Level range tag */}
                <div className="text-[9px] font-mono text-slate-500 mt-1">
                  Lvl {ms.levelRange[0]}-{ms.levelRange[1]}
                </div>
                {isCompleted && (
                  <CheckCircle2 className="absolute top-1.5 right-1.5 w-3 h-3 text-emerald-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Milestone Detail Banner */}
      <div className={`p-4 rounded-2xl bg-gradient-to-r ${currentMilestone.badgeColor} bg-opacity-10 border border-slate-800/50 shadow-md`}>
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-slate-100" />
          <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wide">
            {currentMilestone.title}
          </h2>
        </div>
        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
          {currentMilestone.description}
        </p>
      </div>

      {/* Level Buttons grid */}
      <div className="flex-grow overflow-y-auto max-h-[300px] md:max-h-[380px] pr-1 space-y-2 scrollbar-thin scrollbar-thumb-slate-800">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {filteredLevels.map((lvl) => {
            const isCompleted = completedLevelIds.includes(lvl.id);
            // Level is unlocked if it's the first level, completed already, the previous level is completed, or in sandbox mode
            const isUnlocked =
              lvl.id === 1 ||
              isCompleted ||
              completedLevelIds.includes(lvl.id - 1) ||
              sandboxUnlocked;
            const isActive = lvl.id === currentLevelId;

            return (
              <button
                key={lvl.id}
                disabled={!isUnlocked}
                onClick={() => onSelectLevel(lvl.id)}
                className={`relative p-3 rounded-xl border flex flex-col text-left transition-all group ${
                  isActive
                    ? "bg-slate-950 border-emerald-400 shadow-xl shadow-emerald-400/5 ring-1 ring-emerald-400"
                    : isUnlocked
                    ? "bg-slate-950/80 border-slate-800/60 hover:bg-slate-900 hover:border-slate-700 cursor-pointer"
                    : "bg-slate-950/20 border-slate-900 opacity-40 cursor-not-allowed"
                }`}
                id={`level-card-${lvl.id}`}
              >
                {/* Level Tag Header */}
                <div className="flex justify-between items-center w-full">
                  <span className="text-[9px] font-mono text-slate-500 uppercase">
                    Level {lvl.id}
                  </span>
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : !isUnlocked ? (
                    <Lock className="w-3 h-3 text-slate-600 shrink-0" />
                  ) : null}
                </div>

                {/* Level Title */}
                <h4 className="text-xs font-bold text-slate-200 mt-1 truncate group-hover:text-emerald-400 transition-colors">
                  {lvl.title}
                </h4>

                {/* Subtitle / difficulty badge */}
                <div className="mt-2 flex justify-between items-center">
                  <span
                    className={`text-[8px] px-1.5 py-0.5 rounded font-semibold ${
                      lvl.difficulty === "Beginner"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : lvl.difficulty === "Intermediate"
                        ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                        : lvl.difficulty === "Advanced"
                        ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                        : "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                    }`}
                  >
                    {lvl.difficulty}
                  </span>
                  
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
