import { useState, useEffect, useCallback } from "react";

// BFS Solver
function bfsSolve(capA, capB, target) {
  const start = [0, 0];
  const queue = [[start, []]];
  const visited = new Set();
  visited.add("0,0");

  while (queue.length > 0) {
    const [[a, b], path] = queue.shift();
    const currentPath = [...path, { a, b }];

    if (a === target || b === target) return currentPath;

    const moves = [
      { next: [capA, b], label: `Fill Jug A (${capA}L)` },
      { next: [a, capB], label: `Fill Jug B (${capB}L)` },
      { next: [0, b], label: "Empty Jug A" },
      { next: [a, 0], label: "Empty Jug B" },
      {
        next: [
          Math.max(0, a + b - capB),
          Math.min(capB, a + b),
        ],
        label: "Pour A → B",
      },
      {
        next: [
          Math.min(capA, a + b),
          Math.max(0, a + b - capA),
        ],
        label: "Pour B → A",
      },
    ];

    for (const { next, label } of moves) {
      const key = next.join(",");
      if (!visited.has(key)) {
        visited.add(key);
        queue.push([next, [...currentPath, { a: next[0], b: next[1], move: label }]]);
      }
    }
  }
  return null;
}

function Jug({ capacity, current, label, color }) {
  const pct = capacity > 0 ? (current / capacity) * 100 : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div style={{ fontFamily: "'Courier New', monospace", fontSize: 13, color: "#94a3b8", letterSpacing: 2, textTransform: "uppercase" }}>
        {label} ({capacity}L)
      </div>
      <div style={{
        width: 90, height: 180,
        borderRadius: "4px 4px 12px 12px",
        border: "3px solid #334155",
        background: "#0f172a",
        position: "relative",
        overflow: "hidden",
        boxShadow: `0 0 20px ${color}44, inset 0 0 10px #00000066`
      }}>
        {/* Water fill */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          height: `${pct}%`,
          background: `linear-gradient(180deg, ${color}88, ${color})`,
          transition: "height 0.6s cubic-bezier(0.34,1.56,0.64,1)",
          borderRadius: "0 0 9px 9px",
        }}>
          {/* Wave effect */}
          <div style={{
            position: "absolute", top: -6, left: "-50%",
            width: "200%", height: 12,
            background: `radial-gradient(ellipse at center, ${color}cc 0%, transparent 70%)`,
            animation: "wave 2s ease-in-out infinite",
          }} />
        </div>
        {/* Capacity lines */}
        {[...Array(capacity + 1)].map((_, i) => (
          <div key={i} style={{
            position: "absolute",
            bottom: `${(i / capacity) * 100}%`,
            left: 0, right: 0,
            height: 1,
            background: i === 0 ? "transparent" : "#1e293b",
            display: "flex", alignItems: "center", justifyContent: "flex-end",
            paddingRight: 4,
          }}>
            {i > 0 && <span style={{ fontSize: 9, color: "#475569", fontFamily: "monospace" }}>{i}</span>}
          </div>
        ))}
      </div>
      <div style={{
        fontFamily: "'Courier New', monospace",
        fontSize: 28, fontWeight: "bold",
        color,
        textShadow: `0 0 15px ${color}`,
        transition: "all 0.4s"
      }}>
        {current}L
      </div>
    </div>
  );
}

export default function WaterJugGame() {
  const [capA, setCapA] = useState(4);
  const [capB, setCapB] = useState(3);
  const [target, setTarget] = useState(2);
  const [jugA, setJugA] = useState(0);
  const [jugB, setJugB] = useState(0);
  const [moves, setMoves] = useState(0);
  const [solution, setSolution] = useState(null);
  const [solStep, setSolStep] = useState(-1);
  const [showSolution, setShowSolution] = useState(false);
  const [won, setWon] = useState(false);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [configMode, setConfigMode] = useState(false);
  const [tempA, setTempA] = useState(4);
  const [tempB, setTempB] = useState(3);
  const [tempT, setTempT] = useState(2);

  const checkWin = useCallback((a, b) => {
    if (a === target || b === target) setWon(true);
  }, [target]);

  const doMove = (newA, newB, label) => {
    if (won) return;
    setHistory(h => [...h, { a: jugA, b: jugB }]);
    setJugA(newA);
    setJugB(newB);
    setMoves(m => m + 1);
    checkWin(newA, newB);
  };

  const actions = [
    { label: `Fill A`, icon: "⬆", fn: () => doMove(capA, jugB, "Fill A") },
    { label: `Fill B`, icon: "⬆", fn: () => doMove(jugA, capB, "Fill B") },
    { label: `Empty A`, icon: "⬇", fn: () => doMove(0, jugB, "Empty A") },
    { label: `Empty B`, icon: "⬇", fn: () => doMove(jugA, 0, "Empty B") },
    { label: `A → B`, icon: "➡", fn: () => {
      const pour = Math.min(jugA, capB - jugB);
      doMove(jugA - pour, jugB + pour, "Pour A→B");
    }},
    { label: `B → A`, icon: "⬅", fn: () => {
      const pour = Math.min(jugB, capA - jugA);
      doMove(jugA + pour, jugB - pour, "Pour B→A");
    }},
  ];

  const reset = () => {
    setJugA(0); setJugB(0); setMoves(0);
    setWon(false); setHistory([]);
    setSolStep(-1); setShowSolution(false);
    setError("");
  };

  const handleSolve = () => {
    const sol = bfsSolve(capA, capB, target);
    if (!sol) { setError("No solution exists for these values!"); return; }
    setSolution(sol);
    setSolStep(0);
    setShowSolution(true);
    setJugA(0); setJugB(0); setMoves(0); setWon(false); setHistory([]);
    setError("");
  };

  useEffect(() => {
    if (showSolution && solution && solStep >= 0 && solStep < solution.length) {
      const t = setTimeout(() => {
        const s = solution[solStep];
        setJugA(s.a); setJugB(s.b);
        checkWin(s.a, s.b);
        setSolStep(i => i + 1);
      }, 700);
      return () => clearTimeout(t);
    }
  }, [showSolution, solStep, solution]);

  const applyConfig = () => {
    if (tempT > Math.max(tempA, tempB)) { setError("Target must be ≤ max jug capacity!"); return; }
    setCapA(tempA); setCapB(tempB); setTarget(tempT);
    setConfigMode(false);
    setJugA(0); setJugB(0); setMoves(0); setWon(false);
    setHistory([]); setSolution(null); setSolStep(-1); setShowSolution(false); setError("");
  };

  const undo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory(h => h.slice(0, -1));
    setJugA(last.a); setJugB(last.b);
    setMoves(m => m - 1); setWon(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#020817",
      fontFamily: "'Segoe UI', sans-serif",
      display: "flex", flexDirection: "column", alignItems: "center",
      padding: "24px 16px",
      position: "relative",
      overflow: "hidden",
    }}>
      <style>{`
        @keyframes wave { 0%,100%{transform:translateX(0)} 50%{transform:translateX(-25%)} }
        @keyframes glow { 0%,100%{opacity:0.6} 50%{opacity:1} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.03)} }
        .action-btn:hover { transform: translateY(-2px); filter: brightness(1.2); }
        .action-btn:active { transform: translateY(0); }
      `}</style>

      {/* Background grid */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0,
        backgroundImage: "linear-gradient(#1e293b22 1px, transparent 1px), linear-gradient(90deg, #1e293b22 1px, transparent 1px)",
        backgroundSize: "40px 40px",
        pointerEvents: "none"
      }} />

      <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 700 }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <h1 style={{
            fontFamily: "'Courier New', monospace",
            fontSize: "clamp(22px, 4vw, 36px)",
            color: "#38bdf8",
            textShadow: "0 0 30px #38bdf8aa",
            letterSpacing: 4, margin: 0, textTransform: "uppercase"
          }}>
            💧 Water Jug Problem
          </h1>
          <p style={{ color: "#64748b", fontSize: 13, letterSpacing: 2, marginTop: 6 }}>
            BFS PATHFINDER · MEASURE EXACTLY {target}L
          </p>
        </div>

        {/* Config Panel */}
        {configMode ? (
          <div style={{
            background: "#0f172a", border: "1px solid #1e293b", borderRadius: 16,
            padding: 24, marginBottom: 20, animation: "fadeIn 0.3s ease"
          }}>
            <h3 style={{ color: "#38bdf8", margin: "0 0 16px", fontFamily: "monospace", letterSpacing: 2 }}>CONFIGURE PUZZLE</h3>
            {[["Jug A Capacity", tempA, setTempA, 1, 15], ["Jug B Capacity", tempB, setTempB, 1, 15], ["Target Amount", tempT, setTempT, 1, 15]].map(([label, val, setter, min, max]) => (
              <div key={label} style={{ marginBottom: 14 }}>
                <label style={{ color: "#94a3b8", fontSize: 12, letterSpacing: 1, display: "block", marginBottom: 6 }}>{label}: {val}L</label>
                <input type="range" min={min} max={max} value={val}
                  onChange={e => setter(Number(e.target.value))}
                  style={{ width: "100%", accentColor: "#38bdf8" }} />
              </div>
            ))}
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button onClick={applyConfig} style={{ flex: 1, padding: "10px", background: "#38bdf8", color: "#020817", border: "none", borderRadius: 8, fontWeight: "bold", cursor: "pointer", fontFamily: "monospace", letterSpacing: 1 }}>APPLY</button>
              <button onClick={() => setConfigMode(false)} style={{ flex: 1, padding: "10px", background: "#1e293b", color: "#94a3b8", border: "none", borderRadius: 8, cursor: "pointer", fontFamily: "monospace" }}>CANCEL</button>
            </div>
          </div>
        ) : null}

        {/* Stats bar */}
        <div style={{ display: "flex", justifyContent: "center", gap: 24, marginBottom: 24 }}>
          {[["MOVES", moves], ["JUG A", `${capA}L`], ["JUG B", `${capB}L`], ["TARGET", `${target}L`]].map(([k, v]) => (
            <div key={k} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 10, color: "#475569", letterSpacing: 2, fontFamily: "monospace" }}>{k}</div>
              <div style={{ fontSize: 20, color: "#e2e8f0", fontWeight: "bold", fontFamily: "monospace" }}>{v}</div>
            </div>
          ))}
        </div>

        {/* Jugs */}
        <div style={{ display: "flex", justifyContent: "center", gap: 48, marginBottom: 28 }}>
          <Jug capacity={capA} current={jugA} label="Jug A" color="#38bdf8" />
          <div style={{ display: "flex", alignItems: "center", color: "#334155", fontSize: 28 }}>⇄</div>
          <Jug capacity={capB} current={jugB} label="Jug B" color="#a78bfa" />
        </div>

        {/* Win message */}
        {won && (
          <div style={{
            textAlign: "center", marginBottom: 20,
            padding: "16px", borderRadius: 12,
            background: "linear-gradient(135deg, #065f4622, #06402033)",
            border: "1px solid #10b981",
            animation: "pulse 1.5s ease infinite",
            color: "#10b981", fontFamily: "monospace", letterSpacing: 2, fontSize: 16
          }}>
            🎉 SOLVED IN {moves} MOVES!
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{ textAlign: "center", marginBottom: 16, color: "#f87171", fontFamily: "monospace", fontSize: 13 }}>
            ⚠ {error}
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 18 }}>
          {actions.map(({ label, icon, fn }) => (
            <button key={label} className="action-btn" onClick={fn} disabled={won || showSolution} style={{
              padding: "12px 8px",
              background: "#0f172a", border: "1px solid #1e3a5f",
              borderRadius: 10, color: "#38bdf8",
              fontFamily: "monospace", fontSize: 13, letterSpacing: 1,
              cursor: won || showSolution ? "not-allowed" : "pointer",
              opacity: won || showSolution ? 0.4 : 1,
              transition: "all 0.2s",
            }}>
              {icon} {label}
            </button>
          ))}
        </div>

        {/* Control buttons */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button onClick={reset} style={{ flex: 1, padding: "11px", background: "#1e293b", border: "1px solid #334155", borderRadius: 10, color: "#94a3b8", fontFamily: "monospace", cursor: "pointer", letterSpacing: 1 }}>↺ RESET</button>
          <button onClick={undo} disabled={history.length === 0} style={{ flex: 1, padding: "11px", background: "#1e293b", border: "1px solid #334155", borderRadius: 10, color: "#94a3b8", fontFamily: "monospace", cursor: "pointer", letterSpacing: 1, opacity: history.length === 0 ? 0.4 : 1 }}>⤺ UNDO</button>
          <button onClick={handleSolve} style={{ flex: 1, padding: "11px", background: "linear-gradient(135deg, #1d4ed8, #7c3aed)", border: "none", borderRadius: 10, color: "#fff", fontFamily: "monospace", cursor: "pointer", letterSpacing: 1, fontWeight: "bold" }}>🔍 BFS SOLVE</button>
          <button onClick={() => setConfigMode(c => !c)} style={{ flex: 1, padding: "11px", background: "#0f172a", border: "1px solid #1e3a5f", borderRadius: 10, color: "#64748b", fontFamily: "monospace", cursor: "pointer", letterSpacing: 1 }}>⚙ CONFIG</button>
        </div>

        {/* BFS solution steps */}
        {solution && showSolution && (
          <div style={{ marginTop: 22, background: "#0f172a", border: "1px solid #1e3a5f", borderRadius: 14, padding: 18, animation: "fadeIn 0.4s ease" }}>
            <h3 style={{ color: "#7c3aed", fontFamily: "monospace", margin: "0 0 12px", letterSpacing: 2, fontSize: 13 }}>
              BFS OPTIMAL PATH — {solution.length - 1} STEPS
            </h3>
            <div style={{ maxHeight: 200, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6 }}>
              {solution.map((s, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "7px 12px", borderRadius: 8,
                  background: i < solStep ? "#0d1f3c" : "#0a0f1a",
                  border: `1px solid ${i < solStep ? "#1d4ed8" : "#1e293b"}`,
                  transition: "all 0.3s",
                  opacity: i < solStep ? 1 : 0.4,
                }}>
                  <span style={{ color: "#475569", fontSize: 11, fontFamily: "monospace", minWidth: 24 }}>{i === 0 ? "▶" : String(i).padStart(2, "0")}</span>
                  <span style={{ color: "#38bdf8", fontFamily: "monospace", fontSize: 12 }}>A={s.a}L</span>
                  <span style={{ color: "#64748b" }}>·</span>
                  <span style={{ color: "#a78bfa", fontFamily: "monospace", fontSize: 12 }}>B={s.b}L</span>
                  {s.move && <span style={{ color: "#64748b", fontSize: 11, marginLeft: "auto" }}>{s.move}</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* How it works */}
        <div style={{ marginTop: 18, padding: 16, background: "#0a0f1a", borderRadius: 12, border: "1px solid #1e293b" }}>
          <p style={{ color: "#475569", fontSize: 11, fontFamily: "monospace", margin: 0, lineHeight: 1.8, letterSpacing: 0.5 }}>
            <span style={{ color: "#38bdf8" }}>HOW BFS WORKS:</span> Each jug state (A, B) is a graph node. BFS explores all possible pour operations level by level — guaranteeing the shortest path to the target amount. Use the buttons to solve manually, or hit BFS SOLVE to watch the algorithm animate the optimal solution.
          </p>
        </div>
      </div>
    </div>
  );
}