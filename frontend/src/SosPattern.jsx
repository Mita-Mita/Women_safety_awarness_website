import { useRef, useState } from "react";

const MIN_DOTS = 4;

export default function SosPattern({ mode = "verify", onMatch, onSet, savedPattern, disabled }) {
  const padRef = useRef(null);
  const dotRefs = useRef([]);
  const drawing = useRef(false);
  const [path, setPath] = useState([]);
  const [pts, setPts] = useState([]);
  const [pointer, setPointer] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | ok | wrong
  const defaultHint = mode === "set" ? `Draw a new pattern (min ${MIN_DOTS} dots)` : "Draw your secret pattern to send SOS";
  const [customHint, setHint] = useState("");
  const hint = customHint || defaultHint;
  const pathRef = useRef([]);
  const ptsRef = useRef([]);

  const getPoint = (e) => {
    const r = padRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const dotCenter = (i) => {
    const r = padRef.current.getBoundingClientRect();
    const d = dotRefs.current[i].getBoundingClientRect();
    return { x: d.left + d.width / 2 - r.left, y: d.top + d.height / 2 - r.top };
  };

  const hitDot = (p) => {
    for (let i = 0; i < 9; i++) {
      const c = dotCenter(i);
      if (Math.hypot(c.x - p.x, c.y - p.y) < 30) return i;
    }
    return -1;
  };

  const addDot = (i) => {
    if (i < 0 || pathRef.current.includes(i)) return;
    pathRef.current = [...pathRef.current, i];
    ptsRef.current = [...ptsRef.current, dotCenter(i)];
    setPath(pathRef.current);
    setPts(ptsRef.current);
  };

  const start = (e) => {
    if (disabled) return;
    padRef.current.setPointerCapture?.(e.pointerId);
    drawing.current = true;
    pathRef.current = [];
    ptsRef.current = [];
    setPath([]);
    setPts([]);
    setStatus("idle");
    const p = getPoint(e);
    setPointer(p);
    addDot(hitDot(p));
  };

  const move = (e) => {
    if (!drawing.current) return;
    const p = getPoint(e);
    setPointer(p);
    addDot(hitDot(p));
  };

  const reset = (delay = 700) => {
    setTimeout(() => {
      pathRef.current = [];
      ptsRef.current = [];
      setPath([]);
      setPts([]);
      setHint("");
      setStatus("idle");
    }, delay);
  };

  const end = () => {
    if (!drawing.current) return;
    drawing.current = false;
    setPointer(null);
    const result = pathRef.current.join("-");

    if (pathRef.current.length < MIN_DOTS) {
      setStatus("wrong");
      setHint(`Pattern too short. Connect at least ${MIN_DOTS} dots.`);
      reset();
      return;
    }

    if (mode === "set") {
      setStatus("ok");
      setHint("Pattern saved!");
      onSet?.(result);
      reset(900);
      return;
    }

    if (!savedPattern) {
      setStatus("wrong");
      setHint("No pattern set yet. Please set a pattern first.");
      reset();
      return;
    }

    if (result === savedPattern) {
      setStatus("ok");
      setHint("Pattern matched! Sending SOS...");
      onMatch?.();
      reset(1500);
    } else {
      setStatus("wrong");
      setHint("Wrong pattern. SOS not sent.");
      reset();
    }
  };

  const lineColor = status === "wrong" ? "#dc2626" : status === "ok" ? "#16a34a" : "#7838df";

  return (
    <div className="pattern-wrap">
      <div
        ref={padRef}
        className={`pattern-pad ${status} ${disabled ? "disabled" : ""}`}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <svg className="pattern-lines">
          {pts.map((b, i) => {
            if (i === 0) return null;
            const a = pts[i - 1];
            return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={lineColor} strokeWidth="5" strokeLinecap="round" />;
          })}
          {pointer && pts.length > 0 && (
            <line x1={pts[pts.length - 1].x} y1={pts[pts.length - 1].y} x2={pointer.x} y2={pointer.y} stroke={lineColor} strokeWidth="5" strokeLinecap="round" opacity="0.5" />
          )}
        </svg>
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="pattern-cell">
            <span
              ref={(el) => (dotRefs.current[i] = el)}
              className={`pattern-dot ${path.includes(i) ? "active" : ""}`}
            />
          </div>
        ))}
      </div>
      <p className={`pattern-hint ${status}`}>{hint}</p>
    </div>
  );
}