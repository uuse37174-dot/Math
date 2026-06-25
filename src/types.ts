export type Difficulty = "Beginner" | "Intermediate" | "Advanced" | "University";

export interface Level {
  id: number; // 1 to 100
  title: string;
  milestoneId: number;
  difficulty: Difficulty;
  summary: string; // One sentence quick summary
  explanation: string; // Short intuitive lesson material
  formula?: string; // Standard mathematical formula in LaTeX style or clear text
  physicalAnalogy: string; // The easiest physical analogy
  question: string; // Quick check question
  options: string[]; // Options for multiple choice
  correctAnswer: string; // The exact correct option
  hint: string; // Hint for the question
  // Interactive viz configuration details
  visualizerType: 
    | "2d-shape" // Basic square, rectangle, circle, polygon
    | "conic-section" // Ellipse, parabola, hyperbola
    | "3d-solid" // Sphere, cylinder, cone, polyhedra (with rotate controls)
    | "differential-curvature" // Curvature of curves or saddle points
    | "algebraic-curve" // Elliptic curve or polynomial variety
    | "non-euclidean"; // Hyperbolic disk, Poincaré model
  visualizerParams: Record<string, any>;
}

export interface Milestone {
  id: number;
  title: string;
  description: string;
  levelRange: [number, number]; // [startLevel, endLevel]
  badgeColor: string; // Color code for UI accents
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface UserProgress {
  currentLevel: number;
  completedLevels: number[]; // List of level IDs completed
  score: number;
  sandboxUnlocked: boolean; // Cheat mode to view all levels
}
