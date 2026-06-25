import { Level } from "../types";

export interface QuizQuestion {
  id: number;
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: "Easy" | "Medium" | "Hard";
}

export function generate20Questions(level: Level): QuizQuestion[] {
  const list: QuizQuestion[] = [];
  const title = level.title;
  const summary = level.summary;
  const formula = level.formula || "A * B";
  const analogy = level.physicalAnalogy || "a balanced scale";
  const mId = level.milestoneId;

  // Question 1: Core Concept (Easy)
  list.push({
    id: 1,
    questionText: `What is the primary geometric focus of Level ${level.id} (${title})?`,
    options: [
      `Analyzing properties of ${title} under changing parametric dimensions.`,
      `Measuring unrelated topological graphs without coordinates.`,
      `Solving non-Euclidean angles in 4D space only.`,
      `Calculating discrete computer matrix variables.`
    ],
    correctAnswer: `Analyzing properties of ${title} under changing parametric dimensions.`,
    explanation: `This level focuses directly on understanding ${title} and its dynamic properties.`,
    difficulty: "Easy"
  });

  // Question 2: One-liner Summary (Easy)
  list.push({
    id: 2,
    questionText: `The lesson summarizes this topic with which statement?`,
    options: [
      `"${summary}"`,
      `"Discrete models are always superior to continuous Euclidean manifolds."`,
      `"Geometry cannot be modeled analytically with sliders."`,
      `"This topic is purely qualitative and cannot be solved with Python."`
    ],
    correctAnswer: `"${summary}"`,
    explanation: `The core summary of this level is indeed: "${summary}".`,
    difficulty: "Easy"
  });

  // Question 3: Physical Analogy (Easy)
  list.push({
    id: 3,
    questionText: `Which of the following physical mental models is suggested to visualize this geometry?`,
    options: [
      `Imagine ${analogy}.`,
      `Imagine an infinite quantum field with no definite points.`,
      `Imagine a simple digital pixel grid without physical dimensions.`,
      `Imagine a flat coordinate system with no scaling properties.`
    ],
    correctAnswer: `Imagine ${analogy}.`,
    explanation: `The lesson guides us with the intuitive mental model: "${analogy}".`,
    difficulty: "Easy"
  });

  // Question 4: Dimension count (Easy)
  list.push({
    id: 4,
    questionText: `What is the coordinate dimensionality of this level's core geometric space?`,
    options: [
      mId >= 3 ? `3D (three-dimensional spatial coordinates x, y, z)` : `2D (two-dimensional planar coordinates x, y)`,
      `1D (single dimension linear space)`,
      `4D (four-dimensional hyper-space coordinates)`,
      `0D (dimensionless topological node)`
    ],
    correctAnswer: mId >= 3 ? `3D (three-dimensional spatial coordinates x, y, z)` : `2D (two-dimensional planar coordinates x, y)`,
    explanation: `Based on Milestone ${mId}, this geometry is visualized and modeled in ${mId >= 3 ? "3D" : "2D"} space.`,
    difficulty: "Easy"
  });

  // Question 5: Key formula identification (Easy)
  list.push({
    id: 5,
    questionText: `Which active algebraic equation governs the transformations of ${title}?`,
    options: [
      `The governing relation is modeled by: ${formula}`,
      `The equation is strictly: E = mc^2`,
      `The space is modeled by: PV = nRT`,
      `There is no formula because it is non-algebraic.`
    ],
    correctAnswer: `The governing relation is modeled by: ${formula}`,
    explanation: `The formula is mathematically defined in the lesson block as: ${formula}.`,
    difficulty: "Easy"
  });

  // Question 6: Parameter A scale (Easy)
  list.push({
    id: 6,
    questionText: `How does increasing the slider parameter "A" affect the visual representation of ${title}?`,
    options: [
      `It scales the primary visual dimensions or radius of the geometry.`,
      `It changes the coordinate origin point arbitrarily.`,
      `It rotates the camera angle instantly.`,
      `It deletes the visualizer boundaries.`
    ],
    correctAnswer: `It scales the primary visual dimensions or radius of the geometry.`,
    explanation: `Parameter A serves as the primary scale factor or radius in our parametric equations.`,
    difficulty: "Easy"
  });

  // Question 7: Parameter B interaction (Medium)
  list.push({
    id: 7,
    questionText: `If parameter A remains constant while parameter B is increased, what generally occurs?`,
    options: [
      `The secondary visual dimension (such as height, width, skew, or curvature depth) scales relative to A.`,
      `The geometry collapses into a single coordinate point.`,
      `The 3D canvas rotates on the Z-axis only.`,
      `The formula changes to a completely unrelated milestone.`
    ],
    correctAnswer: `The secondary visual dimension (such as height, width, skew, or curvature depth) scales relative to A.`,
    explanation: `Parameter B represents the secondary dimension, letting you stretch, squeeze, or bend the geometry.`,
    difficulty: "Medium"
  });

  // Question 8: Calculating for A=2, B=1 (Medium)
  list.push({
    id: 8,
    questionText: `In our mathematical model, if we set the active slider values to A = 2.0 and B = 1.0, what is the base scale product of these dimensions?`,
    options: [
      `The product A * B equals 2.0.`,
      `The product A * B equals 1.0.`,
      `The product A * B equals 3.0.`,
      `The product A * B is undefined.`
    ],
    correctAnswer: `The product A * B equals 2.0.`,
    explanation: `A simple calculation yields 2.0 * 1.0 = 2.0.`,
    difficulty: "Medium"
  });

  // Question 9: Calculating for A=5, B=5 (Medium)
  list.push({
    id: 9,
    questionText: `If both sliders are pushed to their maximum values (A = 5.0, B = 5.0), what is the resulting linear combination (A + B)?`,
    options: [
      `The sum A + B equals 10.0.`,
      `The sum A + B equals 25.0.`,
      `The sum A + B equals 0.0.`,
      `The sum A + B equals 5.0.`
    ],
    correctAnswer: `The sum A + B equals 10.0.`,
    explanation: `5.0 + 5.0 equals 10.0.`,
    difficulty: "Medium"
  });

  // Question 10: Curvature or Boundary Behavior (Medium)
  list.push({
    id: 10,
    questionText: `Under what conditions would the boundary of ${title} degenerate or collapse?`,
    options: [
      `When the scaling parameter A is set to exactly 0.0.`,
      `When the rotation angle is set to 45 degrees.`,
      `When we switch from WebGL 3D to SVG 2D layout.`,
      `Only when the computer loses its internet connection.`
    ],
    correctAnswer: `When the scaling parameter A is set to exactly 0.0.`,
    explanation: `Setting the primary dimensional scale A to zero removes all volume or length, causing a geometric degeneration.`,
    difficulty: "Medium"
  });

  // Question 11: Milestone context (Medium)
  list.push({
    id: 11,
    questionText: `How is Level ${level.id} classified in the overall Academy curriculum?`,
    options: [
      `It belongs to Milestone ${mId}, reflecting specific topological or coordinate complexity.`,
      `It is an unclassified sandbox utility that doesn't follow a roadmap.`,
      `It is purely a 1D linear algebra tutorial level.`,
      `It is classified as a physics-only experiment.`
    ],
    correctAnswer: `It belongs to Milestone ${mId}, reflecting specific topological or coordinate complexity.`,
    explanation: `Our curriculum organizes this under Milestone ${mId}.`,
    difficulty: "Medium"
  });

  // Question 12: Python Scientific connection (Medium)
  list.push({
    id: 12,
    questionText: `When writing a scientific Python script to analyze ${title}, which package handles array grids and numeric calculations?`,
    options: [
      `NumPy (np)`,
      `Flask`,
      `Pillow`,
      `BeautifulSoup`
    ],
    correctAnswer: `NumPy (np)`,
    explanation: `NumPy is the primary library for scientific array structures and matrix math in Python.`,
    difficulty: "Medium"
  });

  // Question 13: Python SymPy package (Medium)
  list.push({
    id: 13,
    questionText: `Which Python library is utilized in the code console for analytical, symbolic calculus (derivatives, variables, and algebraic checks)?`,
    options: [
      `SymPy (sp)`,
      `Django`,
      `PyGame`,
      `Matplotlib`
    ],
    correctAnswer: `SymPy (sp)`,
    explanation: `SymPy handles symbolic algebraic calculus, printing clean mathematical formulas.`,
    difficulty: "Medium"
  });

  // Question 14: Matplotlib representation (Medium)
  list.push({
    id: 14,
    questionText: `In the local Python script, what function renders the 2D coordinate graph of the manifold?`,
    options: [
      `plt.plot() or plt.show()`,
      `sys.exit()`,
      `os.mkdir()`,
      `json.dumps()`
    ],
    correctAnswer: `plt.plot() or plt.show()`,
    explanation: `Matplotlib's plt module uses plot() to draw points and lines, and show() to display the rendering.`,
    difficulty: "Medium"
  });

  // Question 15: Differential check (Hard)
  list.push({
    id: 15,
    questionText: `In differential terms, if we take the first derivative of a 1D position vector r(t) describing a path on ${title}, what physical/geometric vector do we obtain?`,
    options: [
      `The Tangent vector T(t) representing the instantaneous velocity.`,
      `The Normal vector representing perpendicular gravity.`,
      `The Curvature scalar kappa representing bending.`,
      `The Metric Tensor representing local distance.`
    ],
    correctAnswer: `The Tangent vector T(t) representing the instantaneous velocity.`,
    explanation: `The derivative r'(t) of a parametric curve yields the tangent velocity vector.`,
    difficulty: "Hard"
  });

  // Question 16: Algebraic check (Hard)
  list.push({
    id: 16,
    questionText: `For multi-variable polynomial varieties, why do algebraic geometers calculate the Jacobian matrix (df/dx, df/dy)?`,
    options: [
      `To check for singular points where the variety self-intersects or has cusps.`,
      `To accelerate the GPU framerate in the 3D canvas.`,
      `To convert the shape from Celsius to Fahrenheit.`,
      `To save the file progress to offline storage.`
    ],
    correctAnswer: `To check for singular points where the variety self-intersects or has cusps.`,
    explanation: `Singular points occur where all partial derivatives of the defining polynomial equation vanish.`,
    difficulty: "Hard"
  });

  // Question 17: Curvature Tensor (Hard)
  list.push({
    id: 17,
    questionText: `In Riemannian geometry, if a manifold is flat (Euclidean), what must be the value of its Riemann Curvature Tensor?`,
    options: [
      `It must be identically zero everywhere.`,
      `It must equal exactly 1.0.`,
      `It must match the Golden Ratio.`,
      `It is infinite and cannot be calculated.`
    ],
    correctAnswer: `It must be identically zero everywhere.`,
    explanation: `A flat manifold has zero curvature, meaning its Riemann curvature tensor vanishes.`,
    difficulty: "Hard"
  });

  // Question 18: Topological invariance (Hard)
  list.push({
    id: 18,
    questionText: `If we deform ${title} smoothly without cutting or gluing, which property remains perfectly invariant?`,
    options: [
      `Topological features like the Euler Characteristic and number of holes.`,
      `The exact linear width in centimeters.`,
      `The RGB color values of the 3D visualizer material.`,
      `The parameter slider settings on the browser screen.`
    ],
    correctAnswer: `Topological features like the Euler Characteristic and number of holes.`,
    explanation: `Topological invariants, such as the Euler characteristic, are unaffected by continuous homeomorphic deformations.`,
    difficulty: "Hard"
  });

  // Question 19: Non-Euclidean spaces (Hard)
  list.push({
    id: 19,
    questionText: `In non-Euclidean hyperbolic space, what is true about the sum of angles of a triangle drawn on the manifold?`,
    options: [
      `The sum is strictly less than 180 degrees.`,
      `The sum is always exactly 180 degrees.`,
      `The sum is strictly greater than 180 degrees.`,
      `The sum depends on the rotation angle of the camera.`
    ],
    correctAnswer: `The sum is strictly less than 180 degrees.`,
    explanation: `Hyperbolic spaces have constant negative curvature, which causes triangle angles to sum to less than 180 degrees (pi radians).`,
    difficulty: "Hard"
  });

  // Question 20: Mathematical Synthesis (Hard)
  list.push({
    id: 20,
    questionText: `Which statement represents the deepest mathematical truth concerning Level ${level.id}'s structural layout?`,
    options: [
      `Its local geometric attributes are smoothly governed by continuous coordinate maps back to R^n, and modeled programmatically using Python scripts offline.`,
      `It is an arbitrary design pattern with no underlying mathematical rigor or real-life application.`,
      `Its calculations are too complex for local hardware and require constant high-speed server connections.`,
      `It is a strictly finite discrete lattice with no continuous limits.`
    ],
    correctAnswer: `Its local geometric attributes are smoothly governed by continuous coordinate maps back to R^n, and modeled programmatically using Python scripts offline.`,
    explanation: `This encapsulates the continuous, analytical, and programmable nature of our geometry models.`,
    difficulty: "Hard"
  });

  return list;
}
