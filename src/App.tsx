import { useEffect, useState, useRef } from "react";
import { generateCards } from "@/game/generateCards";
import type { CardType, Category, Mode } from "@/game/types";
import { FallingPattern } from "@/components/ui/falling-pattern";

type State = "menu" | "playing" | "paused" | "win" | "lose" | "confirmExit";

export default function App() {
  const [state, setState] = useState<State>("menu");
  const [category, setCategory] = useState<Category>("fruits");
  const [gridSize, setGridSize] = useState(4);
  const [mode, setMode] = useState<Mode>("classic");
  const [cards, setCards] = useState<CardType[]>([]);
  const [first, setFirst] = useState<CardType | null>(null);
  const [second, setSecond] = useState<CardType | null>(null);
  const [lock, setLock] = useState(false);
  const [time, setTime] = useState(0);
  const [matchedCount, setMatchedCount] = useState(0);
  const [moves, setMoves] = useState(0);
  const [menuVisible, setMenuVisible] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const playSound = (freq: number, type: OscillatorType = "sine") => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {}
  };

  const getTimeLimit = () => {
    if (mode !== "time") return Infinity;
    if (gridSize === 4) return 60;
    if (gridSize === 6) return 120;
    if (gridSize === 8) return 180;
    return 60;
  };

  const timeLimit = getTimeLimit();
  const timeLeft = mode === "time" ? Math.max(0, timeLimit - time) : null;
  const totalPairs = (gridSize * gridSize) / 2;
  const progress = totalPairs > 0 ? matchedCount / totalPairs : 0;

  function start() {
    setMenuVisible(false);
    setTimeout(() => {
      setCards(generateCards(gridSize, category));
      setMatchedCount(0);
      setMoves(0);
      setState("playing");
      setTime(0);
    }, 300);
  }

  function reset() {
    setState("menu");
    setCards([]);
    setFirst(null);
    setSecond(null);
    setLock(false);
    setMatchedCount(0);
    setMoves(0);
    setTimeout(() => setMenuVisible(true), 50);
  }

  function requestExit() { setState("confirmExit"); }
  function confirmExit() { reset(); }
  function cancelExit() { setState("playing"); }
  function pause() { setState("paused"); }
  function resume() { setState("playing"); }

  function flip(card: CardType) {
    if (lock || state !== "playing") return;
    if (card.isFlipped || card.isMatched) return;
    playSound(440, "sine");
    setCards((prev) => prev.map((c) => c.id === card.id ? { ...c, isFlipped: true } : c));
    if (!first) return setFirst(card);
    setSecond(card);
    setMoves((m) => m + 1);
  }

  useEffect(() => {
    if (!first || !second) return;
    setLock(true);
    const match = first.value === second.value;
    if (match) {
      playSound(660, "sine");
      setTimeout(() => playSound(880, "sine"), 100);
      setCards((prev) => prev.map((c) => c.value === first.value ? { ...c, isMatched: true } : c));
      setMatchedCount((n) => n + 1);
    } else {
      playSound(200, "triangle");
      setTimeout(() => {
        setCards((prev) => prev.map((c) =>
          c.id === first.id || c.id === second.id ? { ...c, isFlipped: false } : c
        ));
      }, 800);
    }
    setTimeout(() => { setFirst(null); setSecond(null); setLock(false); }, 850);
  }, [first, second]);

  useEffect(() => {
    if (cards.length && cards.every((c) => c.isMatched)) {
      setTimeout(() => setState("win"), 400);
    }
  }, [cards]);

  useEffect(() => {
  if (mode === "time" && timeLeft === 0 && state === "playing") {
    setState("lose"); // FIXED
  }
}, [timeLeft, state, mode]);

  useEffect(() => {
    if (state !== "playing") return;
    intervalRef.current = setInterval(() => setTime((t) => t + 1), 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [state]);

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const categoryEmoji: Record<string, string> = { fruits: "🍎", animals: "🐶", icons: "⭐" };
  const modeInfo: Record<Mode, { label: string; desc: string; icon: string }> = {
    classic: { label: "Classic", desc: "Match all pairs freely.", icon: "🧩" },
    time:    { label: "Time",    desc: "Beat the clock.",         icon: "⏱" },
    chaos:   { label: "Chaos",   desc: "Board reshuffles.",       icon: "🌀" },
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap');

        * { box-sizing: border-box; }

        body { background: #0a0a0f; margin: 0; }

        .app-root {
          font-family: 'Syne', sans-serif;
          min-height: 100vh;
          background: radial-gradient(ellipse at 20% 20%, #1a0533 0%, transparent 50%),
                      radial-gradient(ellipse at 80% 80%, #001a33 0%, transparent 50%),
                      #0a0a0f;
          color: #f0eeff;
          overflow: hidden;
        }

        .menu-wrap {
          transition: opacity 0.3s ease, transform 0.3s ease;
        }
        .menu-wrap.hidden {
          opacity: 0;
          transform: scale(0.96);
          pointer-events: none;
        }

        .section {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 16px;
          padding: 18px;
          backdrop-filter: blur(8px);
        }

        .section-label {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.35);
          margin-bottom: 12px;
        }

        .pill {
          padding: 8px 14px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.06);
          color: #f0eeff;
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.18s ease;
          outline: none;
        }
        .pill:hover { background: rgba(255,255,255,0.12); border-color: rgba(255,255,255,0.2); }
        .pill.active {
          background: linear-gradient(135deg, #7c3aed, #4f46e5);
          border-color: transparent;
          color: #fff;
          box-shadow: 0 0 20px rgba(124,58,237,0.4);
        }

        .start-btn {
          width: 100%;
          padding: 14px;
          border-radius: 14px;
          border: none;
          background: linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%);
          color: #fff;
          font-family: 'Syne', sans-serif;
          font-size: 16px;
          font-weight: 800;
          letter-spacing: 0.05em;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 24px rgba(124,58,237,0.4);
          position: relative;
          overflow: hidden;
        }
        .start-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(124,58,237,0.55); }
        .start-btn:active { transform: translateY(0); }

        .hud {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: center;
        }
        .hud-chip {
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          padding: 6px 14px;
          border-radius: 8px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          color: rgba(255,255,255,0.8);
          min-width: 72px;
          text-align: center;
        }
        .hud-btn {
          padding: 6px 14px;
          border-radius: 8px;
          border: 1px solid transparent;
          font-family: 'Syne', sans-serif;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .hud-btn:hover { filter: brightness(1.15); transform: translateY(-1px); }
        .hud-btn:active { transform: translateY(0); }

        .progress-track {
          width: min(85vw, 480px);
          height: 4px;
          background: rgba(255,255,255,0.08);
          border-radius: 99px;
          overflow: hidden;
        }
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #7c3aed, #06b6d4);
          border-radius: 99px;
          transition: width 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        /* ── 3D CARD FLIP ── */
        .card-scene { perspective: 600px; }

        .card-inner {
          width: 100%;
          height: 100%;
          position: relative;
          transform-style: preserve-3d;
          transition: transform 0.45s cubic-bezier(0.34, 1.2, 0.64, 1);
          cursor: pointer;
        }
        .card-inner.flipped { transform: rotateY(180deg); }

        .card-face {
          position: absolute;
          inset: 0;
          border-radius: 10px;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          user-select: none;
        }

        .card-back {
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.1);
          transition: background 0.15s, border-color 0.15s;
        }
        .card-scene:hover .card-back {
          background: rgba(124,58,237,0.18);
          border-color: rgba(124,58,237,0.35);
        }

        .card-front {
          background: linear-gradient(135deg, rgba(124,58,237,0.25), rgba(79,70,229,0.2));
          border: 1px solid rgba(124,58,237,0.35);
          transform: rotateY(180deg);
        }
        .card-front.matched {
          background: linear-gradient(135deg, rgba(16,185,129,0.3), rgba(6,182,212,0.2));
          border-color: rgba(16,185,129,0.5);
          animation: matchPop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes matchPop {
          0%   { transform: rotateY(180deg) scale(1); }
          50%  { transform: rotateY(180deg) scale(1.14); }
          100% { transform: rotateY(180deg) scale(1); }
        }

        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.75);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          animation: fadeIn 0.2s ease;
          z-index: 50;
        }
        .modal-box {
          background: rgba(18,10,35,0.97);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 20px;
          padding: 28px 24px;
          width: 300px;
          text-align: center;
          animation: slideUp 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        @keyframes fadeIn  { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(20px) scale(0.95); opacity: 0; } to { transform: none; opacity: 1; } }

        .modal-title { font-size: 26px; font-weight: 800; margin-bottom: 4px; }
        .modal-sub {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          color: rgba(255,255,255,0.3);
          letter-spacing: 0.1em;
          margin-bottom: 18px;
        }
        .modal-stat {
          display: flex;
          justify-content: space-between;
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          padding: 8px 12px;
          background: rgba(255,255,255,0.04);
          border-radius: 8px;
          margin-bottom: 6px;
          color: rgba(255,255,255,0.5);
        }
        .modal-stat span:last-child { color: #fff; font-weight: 500; }

        .modal-btn {
          width: 100%;
          padding: 11px;
          border-radius: 12px;
          border: none;
          font-family: 'Syne', sans-serif;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.15s ease;
          margin-top: 8px;
        }
        .modal-btn:hover { filter: brightness(1.1); transform: translateY(-1px); }
        .modal-btn:active { transform: translateY(0); }
        .modal-btn.primary { background: linear-gradient(135deg,#7c3aed,#4f46e5); color:#fff; }
        .modal-btn.success { background: linear-gradient(135deg,#059669,#06b6d4); color:#fff; }
        .modal-btn.danger  { background: rgba(239,68,68,0.15); color:#fca5a5; border:1px solid rgba(239,68,68,0.25); }
        .modal-btn.ghost   { background: rgba(255,255,255,0.06); color:rgba(255,255,255,0.6); border:1px solid rgba(255,255,255,0.1); }

        .time-urgent { color: #f87171 !important; animation: blink 1s infinite; }
        @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0.4; } }

        .game-title {
          font-size: clamp(28px, 6vw, 42px);
          font-weight: 800;
          text-align: center;
          letter-spacing: -0.02em;
          background: linear-gradient(135deg, #e0d7ff 0%, #a78bfa 50%, #60a5fa 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 4px;
        }
        .game-subtitle {
          text-align: center;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.15em;
          color: rgba(255,255,255,0.22);
          margin-bottom: 24px;
        }

        .group:hover .tooltip { opacity: 1 !important; }
      `}</style>

      <div className="app-root">
        <FallingPattern />

        <div style={{ position: "relative", zIndex: 10, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>

          {/* ══════════ MENU ══════════ */}
          {state === "menu" && (
            <div className={`menu-wrap ${menuVisible ? "" : "hidden"}`}
              style={{ width: "100%", maxWidth: 460, display: "flex", flexDirection: "column", gap: 14 }}>

              <div>
                <div className="game-title">Memory Blocks</div>
                <div className="game-subtitle">FIND THE MATCHING PAIRS</div>
              </div>

              <div className="section">
                <div className="section-label">Category</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {(["fruits", "animals", "icons"] as Category[]).map((c) => (
                    <button key={c} onClick={() => setCategory(c)}
                      className={`pill ${category === c ? "active" : ""}`} style={{ flex: 1 }}>
                      {categoryEmoji[c]} {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="section">
                <div className="section-label">Grid Size</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {[4, 6, 8].map((g) => (
                    <button key={g} onClick={() => setGridSize(g)}
                      className={`pill ${gridSize === g ? "active" : ""}`} style={{ flex: 1 }}>
                      {g}×{g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="section">
                <div className="section-label">Mode</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {(["classic", "time", "chaos"] as Mode[]).map((m) => (
                    <div key={m} style={{ flex: 1, position: "relative" }} className="group">
                      <button onClick={() => setMode(m)}
                        className={`pill ${mode === m ? "active" : ""}`} style={{ width: "100%" }}>
                        {modeInfo[m].icon} {modeInfo[m].label}
                      </button>
                      <div className="tooltip" style={{
                        position: "absolute", bottom: "calc(100% + 8px)", left: "50%",
                        transform: "translateX(-50%)",
                        background: "rgba(10,10,20,0.97)", border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: 8, padding: "6px 10px", fontSize: 11, whiteSpace: "nowrap",
                        color: "rgba(255,255,255,0.7)", pointerEvents: "none",
                        opacity: 0, transition: "opacity 0.15s", zIndex: 20,
                      }}>
                        {modeInfo[m].desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button className="start-btn" onClick={start}>Start Game →</button>
            </div>
          )}

          {/* ══════════ GAME ══════════ */}
          {state === "playing" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>

              <div className="hud">
                <button className="hud-btn" onClick={pause}
                  style={{ background: "rgba(234,179,8,0.12)", color: "#fde047", borderColor: "rgba(234,179,8,0.22)" }}>
                  ⏸ Pause
                </button>
                <button className="hud-btn" onClick={requestExit}
                  style={{ background: "rgba(239,68,68,0.1)", color: "#fca5a5", borderColor: "rgba(239,68,68,0.2)" }}>
                  ✕ Exit
                </button>
                <div className={`hud-chip ${mode === "time" && timeLeft !== null && timeLeft <= 10 ? "time-urgent" : ""}`}>
                  {mode === "time" ? `⏱ ${formatTime(timeLeft ?? 0)}` : `⏱ ${formatTime(time)}`}
                </div>
                <div className="hud-chip">🎯 {moves}</div>
                <div className="hud-chip">✅ {matchedCount}/{totalPairs}</div>
              </div>

              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress * 100}%` }} />
              </div>

              <div style={{
                display: "grid",
                gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                gap: gridSize === 8 ? 6 : 8,
                width: "min(85vw, 480px)",
              }}>
                {cards.map((c) => {
                  const isFlipped = c.isFlipped || c.isMatched;
                  return (
                    <div key={c.id} className="card-scene" style={{ aspectRatio: "1 / 1" }} onClick={() => flip(c)}>
                      <div className={`card-inner ${isFlipped ? "flipped" : ""}`}>
                        <div className="card-face card-back" style={{ fontSize: gridSize === 8 ? "0.9em" : "1.1em" }}>❓</div>
                        <div className={`card-face card-front ${c.isMatched ? "matched" : ""}`}
                          style={{ fontSize: gridSize === 8 ? "1.1em" : gridSize === 6 ? "1.4em" : "1.8em" }}>
                          {c.value}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}

          {/* ══════════ PAUSE ══════════ */}
          {state === "paused" && (
            <div className="modal-backdrop">
              <div className="modal-box">
                <div className="modal-title">⏸ Paused</div>
                <div className="modal-sub">GAME IS ON HOLD</div>
                <button className="modal-btn primary" onClick={resume}>Resume Game</button>
                <button className="modal-btn danger" onClick={requestExit}>Exit to Menu</button>
              </div>
            </div>
          )}

          {/* ══════════ EXIT CONFIRM ══════════ */}
          {state === "confirmExit" && (
            <div className="modal-backdrop">
              <div className="modal-box">
                <div className="modal-title">Exit?</div>
                <div className="modal-sub">YOUR PROGRESS WILL BE LOST</div>
                <button className="modal-btn danger" onClick={confirmExit}>Yes, Exit</button>
                <button className="modal-btn ghost" onClick={cancelExit}>Keep Playing</button>
              </div>
            </div>
          )}

          {/* ══════════ WIN ══════════ */}
          {state === "win" && (
            <div className="modal-backdrop">
              <div className="modal-box">
                <div style={{ fontSize: 48, marginBottom: 8 }}>🎉</div>
                <div className="modal-title">You Win!</div>
                <div className="modal-sub">BOARD CLEARED</div>
                <div className="modal-stat"><span>Time</span><span>{formatTime(time)}</span></div>
                <div className="modal-stat"><span>Moves</span><span>{moves}</span></div>
                <div className="modal-stat"><span>Grid</span><span>{gridSize}×{gridSize}</span></div>
                <div className="modal-stat"><span>Mode</span><span style={{ textTransform: "capitalize" }}>{mode}</span></div>
                <button className="modal-btn success" onClick={reset}>Back to Menu</button>
              </div>
            </div>
          )}

          {/* ══════════ LOSE ══════════ */}
          {state === "lose" && (
            <div className="modal-backdrop">
              <div className="modal-box">
              <div style={{ fontSize: 48, marginBottom: 8 }}>💀</div>
              <div className="modal-title">Time’s Up!</div>
              <div className="modal-sub">YOU RAN OUT OF TIME</div>
              <div className="modal-stat">
              <span>Matched</span>
              <span>{matchedCount}/{totalPairs}</span>
            </div>

      <div className="modal-stat">
        <span>Moves</span>
        <span>{moves}</span>
      </div>

      <button
        className="modal-btn primary"
        onClick={start}
      >
        Try Again
      </button>

      <button
        className="modal-btn ghost"
        onClick={reset}
      >
        Back to Menu
      </button>
    </div>
  </div>
)}

        </div>
      </div>
    </>
  );
}