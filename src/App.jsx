import { useState, useCallback } from "react";
import "./App.css";

const BUTTONS = [
  ["AC", "+/-", "%", "÷"],
  ["7", "8", "9", "×"],
  ["4", "5", "6", "−"],
  ["1", "2", "3", "+"],
  ["0", ".", "="],
];

const OPS = new Set(["÷", "×", "−", "+"]);

function format(val) {
  const n = parseFloat(val);
  if (isNaN(n)) return val;
  if (Math.abs(n) >= 1e12) return n.toExponential(4);
  const s = n.toPrecision(10).replace(/\.?0+$/, "");
  return s.length > 12 ? n.toExponential(4) : s;
}

export default function App() {
  const [display, setDisplay] = useState("0");
  const [prev, setPrev] = useState(null);
  const [op, setOp] = useState(null);
  const [fresh, setFresh] = useState(true);
  const [history, setHistory] = useState([]);

  const handleButton = useCallback(
    (label) => {
      if (label === "AC") {
        setDisplay("0");
        setPrev(null);
        setOp(null);
        setFresh(true);
        return;
      }

      if (label === "+/-") {
        setDisplay((d) => String(parseFloat(d) * -1));
        return;
      }

      if (label === "%") {
        setDisplay((d) => String(parseFloat(d) / 100));
        return;
      }

      if (OPS.has(label)) {
        setPrev(parseFloat(display));
        setOp(label);
        setFresh(true);
        return;
      }

      if (label === "=") {
        if (op === null || prev === null) return;
        const a = prev;
        const b = parseFloat(display);
        let result;
        if (op === "+") result = a + b;
        else if (op === "−") result = a - b;
        else if (op === "×") result = a * b;
        else if (op === "÷") result = b !== 0 ? a / b : "Error";
        const entry = `${format(String(a))} ${op} ${format(String(b))} = ${typeof result === "number" ? format(String(result)) : result}`;
        setHistory((h) => [entry, ...h].slice(0, 8));
        setDisplay(typeof result === "number" ? String(result) : result);
        setPrev(null);
        setOp(null);
        setFresh(true);
        return;
      }

      if (label === ".") {
        const base = fresh ? "0" : display;
        if (base.includes(".")) return;
        setDisplay(base + ".");
        setFresh(false);
        return;
      }

      // digit
      if (fresh) {
        setDisplay(label);
        setFresh(false);
      } else {
        setDisplay((d) => (d === "0" ? label : d.length < 12 ? d + label : d));
      }
    },
    [display, prev, op, fresh]
  );

  const fontSize =
    display.length > 9 ? "1.6rem" : display.length > 6 ? "2rem" : "2.8rem";

  return (
    <div className="wrapper">
      <div className="calc">
        <div className="header">
          <span className="brand">Calculator</span>
          {op && <span className="op-badge">{op}</span>}
        </div>

        <div className="display">
          {prev !== null && op && (
            <div className="sub-display">
              {format(String(prev))} {op}
            </div>
          )}
          <div className="main-display" style={{ fontSize }}>
            {display === "Error" ? (
              <span style={{ color: "#f87171" }}>Error</span>
            ) : (
              format(display)
            )}
          </div>
        </div>

        <div className="grid">
          {BUTTONS.map((row, ri) =>
            row.map((label) => {
              const isOp = OPS.has(label) || label === "=";
              const isZero = label === "0";
              const isActive = op === label;
              return (
                <button
                  key={label}
                  className={`btn ${isOp ? "op" : ""} ${isZero ? "zero" : ""} ${isActive ? "active" : ""}`}
                  onClick={() => handleButton(label)}
                >
                  {label}
                </button>
              );
            })
          )}
        </div>

        {history.length > 0 && (
          <div className="history">
            <div className="history-title">History</div>
            {history.map((h, i) => (
              <div key={i} className="history-item">
                {h}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
