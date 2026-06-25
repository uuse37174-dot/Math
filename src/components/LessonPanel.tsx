import React, { useState, useEffect } from "react";
import { Level } from "../types";
import { HelpCircle, Check, AlertTriangle, ArrowRight, Lightbulb, BookOpen, Quote, Trophy, RefreshCw } from "lucide-react";
import { generate20Questions, QuizQuestion } from "../utils/quizGenerator";

interface LessonPanelProps {
  level: Level;
  isUnlocked: boolean;
  onLevelCompleted: (levelId: number) => void;
}

export default function LessonPanel({ level, isUnlocked, onLevelCompleted }: LessonPanelProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [quizFailed, setQuizFailed] = useState<boolean>(false);

  // Initialize questions when level changes
  useEffect(() => {
    const qList = generate20Questions(level);
    setQuestions(qList);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setSubmitted(false);
    setIsCorrect(false);
    setShowHint(false);
    setQuizFailed(false);
  }, [level]);

  const activeQuestion: QuizQuestion | undefined = questions[currentQuestionIndex];

  const handleSubmit = () => {
    if (!selectedOption || !activeQuestion) return;
    const correct = selectedOption === activeQuestion.correctAnswer;
    setIsCorrect(correct);
    setSubmitted(true);
    
    if (correct) {
      // If it's the 20th question, complete the level
      if (currentQuestionIndex === 19) {
        onLevelCompleted(level.id);
      }
    } else {
      // Failed!
      setQuizFailed(true);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < 19) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setSubmitted(false);
      setIsCorrect(false);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setSubmitted(false);
    setIsCorrect(false);
    setQuizFailed(false);
  };

  const progressPercentage = ((currentQuestionIndex) / 20) * 100;
  const isFinishedAll = currentQuestionIndex === 19 && submitted && isCorrect;

  return (
    <div id={`lesson-card-${level.id}`} className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md shadow-2xl flex flex-col justify-between h-full space-y-6">
      
      {/* Lesson Text Section */}
      <div className="space-y-4">
        {/* Level Identity Title */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <BookOpen className="w-5 h-5 text-emerald-400" />
          <div>
            <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest font-bold">Level {level.id} Lesson</span>
            <h2 className="text-xl font-bold text-slate-100 tracking-tight">{level.title}</h2>
          </div>
        </div>

        {/* Level One-liner Summary */}
        <p className="text-xs text-emerald-300 bg-emerald-500/5 border border-emerald-500/10 px-3 py-2 rounded-xl italic font-medium leading-relaxed">
          "{level.summary}"
        </p>

        {/* core conceptual lesson text */}
        <div className="text-xs text-slate-300 leading-relaxed space-y-3">
          <p>{level.explanation}</p>
        </div>

        {/* Formula mathematical block */}
        {level.formula && (
          <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 shadow-inner">
            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block mb-1">Mathematical Representation</span>
            <code className="text-sm text-emerald-400 font-mono font-semibold block py-1 select-all leading-normal">
              {level.formula}
            </code>
          </div>
        )}

        {/* Physical Analogy: The Easiest Way to Learn */}
        <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-3 relative overflow-hidden">
          <div className="flex gap-2 items-start relative z-10">
            <Quote className="w-4 h-4 text-amber-400 rotate-180 shrink-0 mt-0.5" />
            <div>
              <span className="text-[9px] font-mono text-amber-400 uppercase tracking-wider block font-bold">Intuitive Mental Model</span>
              <p className="text-xs text-slate-300 italic mt-0.5 leading-relaxed">
                {level.physicalAnalogy}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Challenge / Quiz Box */}
      <div className="border-t border-slate-800/60 pt-5 space-y-4">
        
        {/* Progress Tracker */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-[10px] font-mono">
            <span className="text-slate-400 uppercase tracking-wider font-bold">PROGRESSIVE OFFLINE PROOFS</span>
            <span className="text-emerald-400 font-bold">{currentQuestionIndex + 1} / 20 COMPLETED</span>
          </div>
          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800/40 p-[2px]">
            <div 
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.max(5, progressPercentage)}%` }}
            />
          </div>
        </div>

        {activeQuestion && !quizFailed && !isFinishedAll ? (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200 uppercase tracking-wider">
                <HelpCircle className="w-4 h-4 text-emerald-400 animate-pulse" />
                <span>Question {currentQuestionIndex + 1} of 20</span>
                <span className={`ml-2 text-[8px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                  activeQuestion.difficulty === "Easy" 
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : activeQuestion.difficulty === "Medium"
                    ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                    : "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                }`}>
                  {activeQuestion.difficulty}
                </span>
              </div>
              
              <button
                onClick={() => setShowHint(!showHint)}
                className="flex items-center gap-1 text-[10px] font-mono text-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
                id="hint-toggle-btn"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>{showHint ? "Hide Explanation Hint" : "Show Explanation Hint"}</span>
              </button>
            </div>

            {/* Hint Box */}
            {showHint && (
              <div className="bg-amber-500/5 border border-dashed border-amber-500/20 rounded-xl p-3 text-xs text-amber-200 font-medium">
                💡 <strong className="text-amber-400 font-semibold">Tutor Explanation Hint:</strong> {activeQuestion.explanation}
              </div>
            )}

            {/* Question Text */}
            <p className="text-xs font-semibold text-slate-200 leading-relaxed bg-slate-950/40 border border-slate-850/60 p-3 rounded-xl">
              {activeQuestion.questionText}
            </p>

            {/* Quiz Options */}
            <div className="space-y-2">
              {activeQuestion.options.map((opt, i) => {
                const isSelected = selectedOption === opt;
                const optionLetter = String.fromCharCode(65 + i);

                let optionStyles = "bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-900 hover:border-slate-700";
                if (isSelected) {
                  optionStyles = "bg-emerald-500/10 border-emerald-500/60 text-emerald-100 ring-1 ring-emerald-500/20";
                }
                if (submitted) {
                  if (opt === activeQuestion.correctAnswer) {
                    optionStyles = "bg-emerald-500/15 border-emerald-500 text-emerald-300 font-semibold ring-1 ring-emerald-500/40";
                  } else if (isSelected && !isCorrect) {
                    optionStyles = "bg-rose-500/15 border-rose-500 text-rose-300 ring-1 ring-rose-500/40";
                  } else {
                    optionStyles = "bg-slate-950/20 border-slate-900 text-slate-500 opacity-60 pointer-events-none";
                  }
                }

                return (
                  <button
                    key={i}
                    disabled={submitted}
                    onClick={() => setSelectedOption(opt)}
                    className={`w-full text-left p-3 rounded-xl border text-xs leading-relaxed transition-all cursor-pointer flex items-center justify-between ${optionStyles}`}
                    id={`option-btn-${i}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-5 h-5 rounded-md flex items-center justify-center font-mono text-[10px] font-bold border ${
                        isSelected ? "bg-emerald-400 border-emerald-400 text-slate-950" : "bg-slate-900 border-slate-800 text-slate-400"
                      }`}>
                        {optionLetter}
                      </span>
                      <span>{opt}</span>
                    </div>

                    {submitted && opt === activeQuestion.correctAnswer && (
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 ml-2" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Submit / Next Actions */}
            {!submitted ? (
              <button
                onClick={handleSubmit}
                disabled={!selectedOption}
                className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-xs transition-all tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-emerald-500/5 disabled:shadow-none"
                id="submit-answer-btn"
              >
                <span>SUBMIT PROOF</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="space-y-2 animate-fadeIn">
                <div className="p-3 rounded-xl border bg-emerald-500/10 border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2.5">
                  <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
                  <div>
                    <span className="font-bold">Proof Verified!</span> Correct answer. You are ready to analyze the next mathematical challenge!
                  </div>
                </div>
                {currentQuestionIndex < 19 && (
                  <button
                    onClick={handleNextQuestion}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-xs transition-all tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                    id="next-question-btn"
                  >
                    <span>NEXT PROOF QUESTION</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </>
        ) : quizFailed ? (
          /* FAILURE MODE: That means you haven't read properly! */
          <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-5 text-center space-y-4 animate-shake">
            <div className="w-12 h-12 rounded-full bg-rose-500/15 flex items-center justify-center mx-auto text-rose-400">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-rose-300 tracking-wide uppercase">PROOF REFUTED!</h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-sm mx-auto">
                That is incorrect. <strong className="text-rose-200">This means you haven't read the lesson properly!</strong> Please re-read the mathematical definitions above, adjust the sliders to study the geometry transformation, and try again.
              </p>
            </div>
            <button
              onClick={handleRestartQuiz}
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 py-2.5 px-4 rounded-xl text-xs transition-all font-semibold flex items-center justify-center gap-2 cursor-pointer border border-slate-700"
              id="retry-btn"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Read Again & Restart Quiz</span>
            </button>
          </div>
        ) : (
          /* CELEBRATORY SUCCESS STATE */
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-5 text-center space-y-4 animate-scaleUp">
            <div className="w-12 h-12 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto text-emerald-400">
              <Trophy className="w-6 h-6 text-amber-400" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-emerald-300 tracking-wide uppercase">ALL 20 PROOFS COMPLETED!</h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-sm mx-auto">
                Incredible geometric focus! You have successfully solved all 20 graded mathematical questions for **{level.title}**. This dimension is fully mastered.
              </p>
            </div>
            <div className="text-xs font-mono text-slate-500">
              ✓ Verified & Persistent locally
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
