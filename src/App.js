import { useState, useEffect, useCallback } from "react";

const BUTTONS = [
  ["C", "±", "%", "÷"],
  ["7", "8", "9", "×"],
  ["4", "5", "6", "−"],
  ["1", "2", "3", "+"],
  ["0", ".", "="],
];

const isOperator = (v) => ["÷", "×", "−", "+"].includes(v);

export default function App() {
  const [display, setDisplay] = useState("0");
  const [prev, setPrev] = useState(null);
  const [op, setOp] = useState(null);
  const [waitNext, setWaitNext] = useState(false);
  const [expr, setExpr] = useState("");
  const [pressed, setPressed] = useState(null);
  const [shake, setShake] = useState(false);

  const flash = (label) => {
    setPressed(label);
    setTimeout(() => setPressed(null), 150);
  };

  const compute = useCallback((a, b, operator) => {
    switch (operator) {
      case "+": return a + b;
      case "−": return a - b;
      case "×": return a * b;
      case "÷": return b !== 0 ? a / b : null;
      default: return b;
    }
  }, []);

  const handleButton = useCallback((label) => {
    flash(label);

    if (label === "C") {
      setDisplay("0");
      setPrev(null);
      setOp(null);
      setWaitNext(false);
      setExpr("");
      return;
    }

    if (label === "±") {
      setDisplay((d) => String(parseFloat(d) * -1));
      return;
    }

    if (label === "%") {
      setDisplay((d) => String(parseFloat(d) / 100));
      return;
    }

    if (isOperator(label)) {
      setPrev(parseFloat(display));
      setOp(label);
      setWaitNext(true);
      setExpr(`${display} ${label}`);
      return;
    }

    if (label === "=") {
      if (op && prev !== null) {
        const result = compute(prev, parseFloat(display), op);
        if (result === null) {
          setShake(true);
          setDisplay("Error");
          setTimeout(() => { setShake(false); setDisplay("0"); }, 800);
        } else {
          const clean = parseFloat(result.toFixed(10));
          setExpr(`${prev} ${op} ${display} =`);
          setDisplay(String(clean));
        }
        setPrev(null);
        setOp(null);
        setWaitNext(false);
      }
      return;
    }

    if (waitNext) {
      setDisplay(label === "." ? "0." : label);
      setWaitNext(false);
    } else {
      setDisplay((d) => {
        if (label === "." && d.includes(".")) return d;
        if (d === "0" && label !== ".") return label;
        return d + label;
      });
    }
  }, [display, op, prev, waitNext, compute]);

  useEffect(() => {
    const map = {
      "0":"0","1":"1","2":"2","3":"3","4":"4","5":"5","6":"6","7":"7","8":"8","9":"9",
      ".":".","Enter":"=","Backspace":"C","Escape":"C",
      "+":"+","-":"−","*":"×","/":"÷","%":"%"
    };
    const handler = (e) => {
      const label = map[e.key];
      if (label) { e.preventDefault(); handleButton(label.trim()); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleButton]);

  const formatDisplay = (val) => {
    if (val === "Error") return val;
    const n = parseFloat(val);
    if (isNaN(n)) return val;
    if (val.endsWith(".")) return val;
    if (Math.abs(n) >= 1e12) return n.toExponential(4);
    return val.length > 12 ? n.toPrecision(8) : val;
  };

  const btnStyle = (label) => {
    const base = {
      position: "relative",
      border: "none",
      borderRadius: "16px",
      fontSize: "20px",
      fontWeight: "600",
      fontFamily: "'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
      cursor: "pointer",
      transition: "all 0.12s cubic-bezier(0.34,1.56,0.64,1)",
      letterSpacing: "-0.3px",
      transform: pressed === label ? "scale(0.92)" : "scale(1)",
      boxShadow: pressed === label
        ? "0 2px 8px rgba(0,0,0,0.25)"
        : "0 4px 16px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.12)",
    };

    if (label === "C") return { ...base, background: "linear-gradient(145deg,#ff6b6b,#ee5a24)", color: "#fff" };
    if (label === "=") return { ...base, background: "linear-gradient(145deg,#a78bfa,#7c3aed)", color: "#fff" };
    if (isOperator(label)) return { ...base, background: "linear-gradient(145deg,#8b5cf6,#6d28d9)", color: "#fff" };
    if (["±", "%"].includes(label)) return { ...base, background: "rgba(52, 138, 218, 0.86)", color: "#c4b5fd" };
    return { ...base, background: "rgba(61, 51, 206, 0.07)", color: "#f1f5f9" };
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #1a1a4e 0%, #4a3f8f 50%, #3d3470 100%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
    }}>

      <div style={{ marginBottom: "20px", textAlign: "center" }}>
        <div style={{ fontSize: "22px", letterSpacing: "2px", color: "#fff", fontWeight: "700" }}>
          Calculator
        </div>
        <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", marginTop: "4px" }}>
          Keyboard shortcuts supported
        </div>
      </div>

      <div style={{
        width: "320px",
        background: "rgba(255,255,255,0.05)",
        backdropFilter: "blur(40px)",
        WebkitBackdropFilter: "blur(40px)",
        borderRadius: "32px",
        border: "1px solid rgba(255,255,255,0.12)",
        padding: "24px",
        boxShadow: "0 32px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)",
      }}>

        <div style={{
          background: "rgba(0,0,0,0.4)",
          borderRadius: "20px",
          padding: "20px 24px 16px",
          marginBottom: "20px",
          border: "1px solid rgba(255,255,255,0.06)",
          minHeight: "96px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          overflow: "hidden",
        }}>
          <div style={{
            fontSize: "13px",
            color: "rgba(167,139,250,0.7)",
            textAlign: "right",
            minHeight: "18px",
            marginBottom: "8px",
            letterSpacing: "0.5px",
          }}>
            {expr}
          </div>
          <div style={{
            fontSize: display.length > 9 ? "28px" : "44px",
            fontWeight: "200",
            color: display === "Error" ? "#ff6b6b" : "#ffffff",
            textAlign: "right",
            letterSpacing: "-2px",
            lineHeight: "1",
            transition: "font-size 0.15s ease",
            animation: shake ? "shake 0.4s ease" : "none",
          }}>
            {formatDisplay(display)}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {BUTTONS.map((row, ri) => (
            <div key={ri} style={{ display: "grid", gridTemplateColumns: row.length === 3 ? "2fr 1fr 1fr" : "repeat(4,1fr)", gap: "12px" }}>
              {row.map((label) => (
                <button
                  key={label}
                  onClick={() => handleButton(label)}
                  style={{
                    ...btnStyle(label),
                    height: "64px",
                    width: "100%",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: "20px", fontSize: "11px", color: "rgba(255,255,255,0.2)", letterSpacing: "1px" }}>
        Built with React · Glass UI Design
      </div>

      <style>{`
        @keyframes shake {
          0%,100%{transform:translateX(0)}
          20%{transform:translateX(-8px)}
          40%{transform:translateX(8px)}
          60%{transform:translateX(-6px)}
          80%{transform:translateX(6px)}
        }
        button:hover {
          filter: brightness(1.15);
          transform: scale(1.04) !important;
        }
      `}</style>
    </div>
  );
}