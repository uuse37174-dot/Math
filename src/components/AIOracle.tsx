import React, { useState, useRef, useEffect } from "react";
import { Level, ChatMessage } from "../types";
import { Send, Sparkles, MessageSquare, AlertCircle, Loader, Wifi, WifiOff } from "lucide-react";

interface AIOracleProps {
  level: Level;
}

// Client-side rule-based local solver engine to run completely offline
function solveLocally(question: string, level: Level): string {
  const q = question.toLowerCase();
  
  if (q.includes("analogy") || q.includes("physics") || q.includes("physical") || q.includes("mental model")) {
    return `### 💡 Physical Analogy for **Level ${level.id}: ${level.title}**

Here is an intuitive mental model to help you visualize this concept clearly:

* **The Core Metaphor:** ${level.physicalAnalogy}
* **How it works:** When studying ${level.title}, we map these abstract properties to physical experiences we can feel or see. For instance, notice how the geometry has specific boundaries or constraints.
* **Key takeaway:** Think of it like a template or path. By altering the sliders in the visualizer, you are changing physical dimensions—like stretching a rubber sheet or adjusting a telescope lens!`;
  }

  if (q.includes("engineering") || q.includes("science") || q.includes("real life") || q.includes("used in") || q.includes("application")) {
    let applications = "architectural support designs and structural engineering models.";
    if (level.milestoneId === 1) {
      applications = "computer graphics, laser cutting, floor tiling, and standard blueprint designs.";
    } else if (level.milestoneId === 2) {
      applications = "satellite dish designs (parabolic reflectors), astronomical telescopes, GPS multilateration, and pathfinding orbits of comets.";
    } else if (level.milestoneId === 3) {
      applications = "3D CAD modeling, architectural dome design, computer gaming collision detection, and stress analysis in load-bearing structures.";
    } else if (level.milestoneId === 4) {
      applications = "aerospace engineering trajectories, fiber optic cable twist modeling, road curve banking (geodesics), and computer animation motion paths.";
    } else if (level.milestoneId === 5) {
      applications = "elliptic curve cryptography (which secures blockchain transactions and HTTPS requests), algebraic coding theory, and advanced robotics joints.";
    } else if (level.milestoneId === 6) {
      applications = "Einstein's Theory of General Relativity (modeling spacetime curvature near black holes), cartography map projections, and quantum mechanics state manifolds.";
    }

    return `### 🚀 Modern Applications of **${level.title}**

In modern technology, engineering, and science, this concept is incredibly vital:

1. **Applied Field:** ${applications}
2. **Industrial Utility:** Without modeling the underlying mathematical curves of ${level.title}, standard physical structures would crack or fail due to high stresses, or data transfers wouldn't be secure.
3. **Did you know?** In Python, researchers use scientific packages like NumPy and SymPy to simulate these exact properties, enabling rapid prototyping for advanced devices!`;
  }

  if (q.includes("formula") || q.includes("step-by-step") || q.includes("math") || q.includes("proof") || q.includes("calculate")) {
    return `### 📐 Step-by-Step Formula Breakdown

Let's dissect the core math representing **${level.title}**:

* **Active Formula:** \`${level.formula || "No explicit formula is needed for this level's qualitative conceptualization"}\`
* **Variable Breakdown:**
  * **paramA**: Represents the primary scale, radius, or dimensional length.
  * **paramB**: Represents the secondary axis height, width, or curvature depth.
  * **paramC**: Controls higher-dimensional orientation or skew variables in 3D settings.
* **How to Calculate:**
  1. Identify the input coordinates or visual slider dimensions.
  2. Input these values directly into the active formula.
  3. The resulting number indicates critical values like Area, Perimeter, Curvature, or Topological Invariant metrics shown in the green indicator box on the screen!`;
  }

  if (q.includes("higher dimension") || q.includes("dimension") || q.includes("higher") || q.includes("3d") || q.includes("4d") || q.includes("manifold")) {
    let higherDimText = "generalizing these bounds to multi-dimensional coordinate fields.";
    if (level.milestoneId === 1) {
      higherDimText = "stepping from 2D flat sheets to 3D solid projections (prisms, cylinders) and n-dimensional hyperplanes.";
    } else if (level.milestoneId === 2) {
      higherDimText = "moving from 2D planar conic slices to 3D quadric surfaces (ellipsoids, paraboloids, hyperboloids) in R³.";
    } else if (level.milestoneId === 3) {
      higherDimText = "extending 3D shapes to 4D hyperspheres, tesseracts, or higher multi-dimensional vector lattices.";
    } else if (level.milestoneId === 4) {
      higherDimText = "extending simple curve curvature to Gaussian curvature, Ricci curvature, and sectional curvature on n-dimensional Riemannian manifolds.";
    } else if (level.milestoneId === 5) {
      higherDimText = "extending algebraic curves to high-degree algebraic varieties, complex surfaces, and Calabi-Yau manifolds in superstring theory.";
    } else if (level.milestoneId === 6) {
      higherDimText = "exploring the absolute limits of topological spaces, where coordinates are generalized to infinite-dimensional Hilbert spaces.";
    }

    return `### 🌌 Connection to Higher Dimensions

Understanding **${level.title}** opens the doorway to higher-dimensional mathematics:

* **Extension Principle:** ${higherDimText}
* **Symmetry Retention:** When we generalize a concept like this, its fundamental mathematical symmetries often remain invariant even in 4D, 5D, or infinite dimensions!
* **Conceptual visualization:** Imagine a 3D shadow of a 4D rotating shape. Similarly, the sliders we are manipulating let us look at cross-sections of higher-dimensional geometric manifolds!`;
  }

  return `### 📐 Local Geometry Oracle Answer

Thank you for your question about **Level ${level.id}: ${level.title}**!

I am currently running in **Offline Local Solver Mode** to save network traffic. Let me explain the key elements of this topic:

1. **Conceptual Core:** ${level.summary}
2. **Formula Context:** This level relies on \`${level.formula || "Intuitive definitions"}\` which scales with our active visual parameters (A, B, C).
3. **How to study:** Try adjusting the parameters to watch the geometry transform, and take a look at the **Python Connection** tab to see how scientific Python libraries script this exact shape!

*Is there a specific part you'd like to dive into? You can ask about "physical analogy", "modern engineering", "formula breakdown", or "higher dimensions" for a dedicated deep dive!*`;
}

export default function AIOracle({ level }: AIOracleProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [offlineMode, setOfflineMode] = useState<boolean>(() => {
    // Default to true if user requested offline, or false if they want to try API first
    return false;
  });
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Suggested prompt templates
  const suggestions = [
    "Explain using a simple physical analogy",
    "How is this used in modern engineering or science?",
    "Break down the math formula step-by-step",
    "How does this connect to higher dimensions?"
  ];

  // Refresh chat history when level changes, seeding with a welcoming message from the Geometry Oracle
  useEffect(() => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: `Greetings! I am the **Geometry Oracle** 📐. I am here to help you master **Level ${level.id}: ${level.title}** (${level.difficulty} level). 

* **Physical Analogy:** ${level.physicalAnalogy}
* **Core Formula:** \`${level.formula || "None"}\`

Feel free to click one of my quick questions below, or ask any custom question you have! How can I make this concept easier for you?`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    ]);
    setErrorMsg(null);
  }, [level]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setMessages((prev) => [...prev, userMsg]);
    setUserInput("");
    setIsLoading(true);
    setErrorMsg(null);

    // If offline mode is enabled, solve locally instantly
    if (offlineMode) {
      setTimeout(() => {
        const localReply = solveLocally(textToSend, level);
        const assistantMsg: ChatMessage = {
          id: Math.random().toString(36).substr(2, 9),
          role: "assistant",
          content: localReply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        };
        setMessages((prev) => [...prev, assistantMsg]);
        setIsLoading(false);
      }, 400);
      return;
    }

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          level: level.id,
          levelTitle: level.title,
          difficulty: level.difficulty,
          userQuestion: textToSend,
          messages: messages.map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch response");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: Math.random().toString(36).substr(2, 9),
        role: "assistant",
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.warn("Tutor API failed, falling back to local offline solver:", err);
      // Fallback automatically to high-quality local offline response
      const localReply = solveLocally(textToSend, level);
      const assistantMsg: ChatMessage = {
        id: Math.random().toString(36).substr(2, 9),
        role: "assistant",
        content: `*(Notice: Switched to Local Offline Solver)*\n\n${localReply}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      setMessages((prev) => [...prev, assistantMsg]);
      // Silently set offline mode to prevent subsequent lags
      setOfflineMode(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id={`ai-oracle-panel-${level.id}`} className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 backdrop-blur-md shadow-2xl flex flex-col h-[520px] justify-between">
      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
          <div>
            <h3 className="text-sm font-bold text-slate-200 tracking-wide uppercase">AI Geometry Oracle</h3>
            <p className="text-[10px] text-slate-400 font-mono">
              {offlineMode ? "OFFLINE MATHEMATICS SOLVER" : "POWERED BY GEMINI 3.5-FLASH"}
            </p>
          </div>
        </div>

        {/* Offline / Online Selector Toggle */}
        <button
          onClick={() => setOfflineMode(!offlineMode)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[9px] font-mono font-bold border transition-all cursor-pointer ${
            offlineMode
              ? "bg-amber-500/10 border-amber-500/40 text-amber-400"
              : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
          }`}
          title={offlineMode ? "Switch to cloud API mode" : "Switch to local offline solver"}
          id="offline-toggle-btn"
        >
          {offlineMode ? <WifiOff className="w-3 h-3" /> : <Wifi className="w-3 h-3" />}
          <span>{offlineMode ? "OFFLINE ACTIVE" : "ONLINE CLOUD"}</span>
        </button>
      </div>

      {/* Messages Window */}
      <div className="flex-grow overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col max-w-[85%] ${
              msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
            }`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[10px] font-mono text-slate-500 uppercase">
                {msg.role === "user" ? "You" : "Geometry Oracle"}
              </span>
              <span className="text-[9px] text-slate-600">{msg.timestamp}</span>
            </div>
            
            <div
              className={`rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-sm ${
                msg.role === "user"
                  ? "bg-amber-500/10 border border-amber-500/30 text-amber-100 rounded-tr-none"
                  : "bg-slate-950/70 border border-slate-800/60 text-slate-300 rounded-tl-none"
              }`}
            >
              {/* Basic parser to make markdown look beautiful inside the chat block */}
              {msg.content.split("\n").map((line, idx) => {
                // Check if bullet point
                if (line.trim().startsWith("* ") || line.trim().startsWith("- ")) {
                  return (
                    <li key={idx} className="ml-2 pl-1 list-disc list-inside my-1">
                      {line.replace(/^[\s*-]+/, "").trim()}
                    </li>
                  );
                }
                // Check if bold title
                let styledLine = line;
                const boldRegex = /\*\*(.*?)\*\*/g;
                let match;
                const parts: React.ReactNode[] = [];
                let lastIndex = 0;
                while ((match = boldRegex.exec(line)) !== null) {
                  parts.push(line.substring(lastIndex, match.index));
                  parts.push(<strong key={match.index} className="text-amber-400 font-semibold">{match[1]}</strong>);
                  lastIndex = boldRegex.lastIndex;
                }
                parts.push(line.substring(lastIndex));

                return (
                  <p key={idx} className={line.trim() === "" ? "h-2" : "my-1"}>
                    {parts.length > 1 ? parts : styledLine}
                  </p>
                );
              })}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 mr-auto text-slate-500 text-xs font-mono pl-2">
            <Loader className="w-3.5 h-3.5 animate-spin text-amber-400" />
            <span>Oracle is channeling geometric proof...</span>
          </div>
        )}

        {errorMsg && (
          <div className="flex gap-2 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Connection Error</p>
              <p className="opacity-90 text-[11px] mt-0.5">{errorMsg}</p>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggested prompts buttons */}
      <div className="mt-3 pt-3 border-t border-slate-800/60 space-y-1.5">
        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wide">Suggested Inquiries</p>
        <div className="flex flex-wrap gap-1">
          {suggestions.map((sug, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(sug)}
              disabled={isLoading}
              className="text-[10px] bg-slate-950/90 text-slate-400 hover:text-amber-300 hover:bg-slate-800 border border-slate-800/80 px-2 py-1.5 rounded-lg text-left transition-all cursor-pointer disabled:opacity-50"
              id={`sug-btn-${i}`}
            >
              {sug}
            </button>
          ))}
        </div>
      </div>

      {/* Chat input box */}
      <div className="mt-3 flex items-center gap-2">
        <input
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSendMessage(userInput)}
          placeholder="Ask the Oracle a geometry question..."
          disabled={isLoading}
          className="flex-grow bg-slate-950 border border-slate-800/80 rounded-xl px-4 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500/50 transition-all disabled:opacity-50"
          id="chat-input"
        />
        <button
          onClick={() => handleSendMessage(userInput)}
          disabled={!userInput.trim() || isLoading}
          className="bg-amber-500 hover:bg-amber-600 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 p-2.5 rounded-xl transition-all flex items-center justify-center cursor-pointer shrink-0"
          id="send-chat-btn"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
