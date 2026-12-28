import React, { useEffect, useMemo, useRef, useState } from "react";
import { Hex } from "../../skin/kit";

export const SKILL_NAMES = [
  "Open ring", "Bar with a moving key", "Hexagon track", "Tick ring", "Shrink to fit", "Half circle with needle",
  "Keep it inside", "Hit every piece", "Two rings, two keys", "Falling keys",
];

export interface GameProps {
  /** Size of the target in degrees, as scripts pass it. Bigger is easier. */
  size: number;
  speed: number;
  /** The key to press, and every key that counts as an answer. */
  keyName: string;
  keys?: string[];
  onDone: (success: boolean) => void;
  /** Plays by itself on repeat, for previews. */
  demo?: boolean;
}

const BASE_MS = 2000;
const rand = (min: number, max: number) => min + Math.random() * Math.max(0, max - min);

/** Latin key name, also on keyboards with another alphabet. */
export const keyOf = (e: KeyboardEvent) => {
  if (e.key.charCodeAt(0) >= 880) {
    if (e.code.startsWith("Key") && e.code.length === 4) return e.code.charAt(3).toLowerCase();
    if (e.code.startsWith("Digit") && e.code.length === 6) return e.code.charAt(5);
  }
  return e.key.toLowerCase();
};

/** Runs a game: a clock in seconds, the keys, and one single result. */
const useGame = ({ onDone, keys, demo, speed }: GameProps, tick: (t: number, dt: number) => void, press?: (key: string, up: boolean) => void) => {
  const [, draw] = useState(0);
  const over = useRef(false);
  const fns = useRef({ tick, press, onDone });
  fns.current = { tick, press, onDone };
  const end = (success: boolean) => {
    if (over.current) return;
    if (demo) return;
    over.current = true;
    fns.current.onDone(success);
  };

  useEffect(() => {
    over.current = false;
    const start = performance.now();
    let last = start;
    let id = 0;
    const frame = (now: number) => {
      if (over.current) return;
      fns.current.tick(Math.max(0, (now - start) / 1000), Math.min(0.1, Math.max(0, now - last) / 1000));
      last = now;
      draw((n) => n + 1);
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    const key = (e: KeyboardEvent) => {
      if (e.repeat || over.current) return;
      const k = keyOf(e);
      if (keys && !keys.includes(k)) return;
      fns.current.press?.(k, e.type === "keyup");
    };
    if (!demo) {
      window.addEventListener("keydown", key);
      window.addEventListener("keyup", key);
    }
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
    };
  }, [demo]);

  return { end, ms: BASE_MS / Math.max(speed || 0, 0.0001) };
};

/** One trip of a marker, 0 to 1, with one target on the way. Six of the games are this with another drawing. */
const useTrip = (p: GameProps) => {
  const share = Math.min(0.9, p.size / 360);
  const from = useMemo(() => rand(1 / 3, 1 - share), []);
  const at = useRef(0);
  const g = useGame(
    p,
    (t) => {
      const v = (t * 1000) / g.ms;
      at.current = p.demo ? v % 1 : Math.min(1, v);
      if (v >= 1) g.end(false);
    },
    (key, up) => {
      if (!up) g.end(key === p.keyName && at.current >= from && at.current <= from + share);
    },
  );
  return { at: at.current, from, to: from + share };
};

const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
const on = (r: number, deg: number, c = 100): [number, number] => [c + r * Math.cos(rad(deg)), c + r * Math.sin(rad(deg))];
export const arc = (r: number, a: number, b: number, c = 100) => {
  const [x1, y1] = on(r, a, c);
  const [x2, y2] = on(r, Math.min(b, a + 359.9), c);
  return `M${x1} ${y1}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};
const hexAt = (r: number, c = 100) =>
  [0, 60, 120, 180, 240, 300].map((d) => on(r, d, c).join(" ")).reduce((s, xy, i) => s + (i ? "L" : "M") + xy, "") + "Z";
/** Point on a hexagon outline, going around once from the top. */
const onHex = (r: number, p: number): [number, number] => {
  const s = (p % 1) * 6;
  const i = Math.floor(s);
  const [a, b] = [on(r, i * 60), on(r, i * 60 + 60)];
  return [a[0] + (b[0] - a[0]) * (s - i), a[1] + (b[1] - a[1]) * (s - i)];
};

const Tip: React.FC<{ children: React.ReactNode }> = ({ children }) => <div className="sk-tip">{children}</div>;
const Label: React.FC<{ children: React.ReactNode; y?: number; x?: number; cls?: string }> = ({ children, x = 100, y = 100, cls = "" }) => (
  <text x={x} y={y} className={`sk-t ${cls}`} textAnchor="middle" dominantBaseline="central">{children}</text>
);
const K = (k: string) => k.toUpperCase();

const OpenRing: React.FC<GameProps> = (p) => {
  const { at, from, to } = useTrip(p);
  const [x, y] = on(80, at * 360);
  return (
    <>
      <svg viewBox="0 0 200 200" className="sk-g">
        <circle cx="100" cy="100" r="96" className="sk-bg" />
        <circle cx="100" cy="100" r="80" className="sk-tr" />
        <path d={arc(80, from * 360, to * 360)} className="sk-z sk-rnd" />
        <circle cx={x} cy={y} r="11" className="sk-m" />
        <Label>{K(p.keyName)}</Label>
      </svg>
      <Tip>Press {K(p.keyName)} in the marked area</Tip>
    </>
  );
};

const MovingKey: React.FC<GameProps> = (p) => {
  const { at, from, to } = useTrip(p);
  return (
    <>
      <div className="sk-bar">
        <div>
          <i style={{ left: `${from * 100}%`, width: `${(to - from) * 100}%` }} />
          <b style={{ left: `${at * 100}%` }}>{K(p.keyName)}</b>
        </div>
      </div>
      <Tip>Press {K(p.keyName)} in the marked area</Tip>
    </>
  );
};

const HexTrack: React.FC<GameProps> = (p) => {
  const { at, from, to } = useTrip(p);
  const [x, y] = onHex(82, at);
  const len = (to - from) * 100;
  return (
    <>
      <svg viewBox="0 0 200 200" className="sk-g">
        <path d={hexAt(98)} className="sk-bg" />
        <path d={hexAt(82)} className="sk-tr" />
        <path d={hexAt(82)} pathLength={100} className="sk-z" strokeDasharray={`${len} ${100 - len}`} strokeDashoffset={-from * 100} />
        <path d={hexAt(40)} className="sk-key" />
        <circle cx={x} cy={y} r="10" className="sk-m" />
        <Label>{K(p.keyName)}</Label>
      </svg>
      <Tip>Press {K(p.keyName)} in the marked area</Tip>
    </>
  );
};

const TickRing: React.FC<GameProps> = (p) => {
  const { at, from, to } = useTrip(p);
  const line = (deg: number, a: number, b: number) => {
    const [x1, y1] = on(a, deg);
    const [x2, y2] = on(b, deg);
    return { x1, y1, x2, y2 };
  };
  return (
    <>
      <svg viewBox="0 0 200 200" className="sk-g">
        <circle cx="100" cy="100" r="98" className="sk-bg" />
        {Array.from({ length: 60 }, (_, i) => {
          const lit = i / 60 >= from && i / 60 <= to;
          return <line key={i} {...line(i * 6, lit ? 68 : 74, 88)} className={lit ? "sk-tick on" : "sk-tick"} />;
        })}
        <line {...line(at * 360, 58, 92)} className="sk-hand" />
        <Label cls="ac">{K(p.keyName)}</Label>
      </svg>
      <Tip>Press {K(p.keyName)} in the marked area</Tip>
    </>
  );
};

const Shrink: React.FC<GameProps> = (p) => {
  const { at, from, to } = useTrip(p);
  const r = (v: number) => 98 - v * 72;
  return (
    <>
      <svg viewBox="0 0 200 200" className="sk-g">
        <path d={hexAt(r(from))} className="sk-bg" />
        <path d={hexAt((r(from) + r(to)) / 2)} className="sk-z" style={{ strokeWidth: (r(from) - r(to)) * 0.88 }} />
        <path d={hexAt(r(at))} className="sk-shr" />
        <Label>{K(p.keyName)}</Label>
      </svg>
      <Tip>Press {K(p.keyName)} when the outlines meet</Tip>
    </>
  );
};

const Needle: React.FC<GameProps> = (p) => {
  const { at, from, to } = useTrip(p);
  const deg = (v: number) => -90 + v * 180;
  const [x, y] = on(86, deg(at), 110);
  return (
    <>
      <svg viewBox="0 0 220 140" className="sk-g sk-wide">
        <path d="M4 116A106 106 0 0 1 216 116Z" className="sk-bg" />
        <path d={arc(84, -90, 90, 110)} className="sk-tr" />
        <path d={arc(84, deg(from), deg(to), 110)} className="sk-z" />
        <line x1="110" y1="110" x2={x} y2={y} className="sk-hand" />
        <g transform="translate(74 74) scale(.36)"><path d={hexAt(70)} className="sk-key sk-key-f" /></g>
        <Label x={110} y={110} cls="sm">{K(p.keyName)}</Label>
      </svg>
      <Tip>Press {K(p.keyName)} in the marked area</Tip>
    </>
  );
};

const KeepInside: React.FC<GameProps> = (p) => {
  const s = useRef({ y: 0.5, v: 0, hold: false, zone: 0.4, aim: 0.6, fill: 0.25 });
  const h = Math.min(0.6, 0.24 + p.size / 240);
  const g = useGame(
    p,
    (t, dt) => {
      const o = s.current;
      if (p.demo) o.hold = o.y < o.zone + h / 2;
      o.v = Math.max(-0.9, Math.min(0.9, o.v + (o.hold ? 1.9 : -1.6) * dt));
      o.y += o.v * dt;
      if (o.y <= 0 || o.y >= 1) {
        o.y = Math.min(1, Math.max(0, o.y));
        o.v = 0;
      }
      if (Math.abs(o.aim - o.zone) < 0.02) o.aim = rand(0, 1 - h);
      o.zone += Math.sign(o.aim - o.zone) * 0.16 * p.speed * dt;
      const inside = o.y >= o.zone && o.y <= o.zone + h;
      // A second of grace, so nobody loses before they see what to do.
      o.fill += (inside ? 0.34 : t > 1 ? -0.26 : 0) * dt;
      if (p.demo) o.fill = o.fill >= 1 ? 0.2 : o.fill;
      else if (o.fill >= 1) g.end(true);
      else if (o.fill <= 0) g.end(false);
    },
    (key, up) => {
      if (key === p.keyName) s.current.hold = !up;
    },
  );
  const o = s.current;
  return (
    <>
      <div className="sk-lift">
        <div className="sk-shaft">
          <i style={{ bottom: `${o.zone * 100}%`, height: `${h * 100}%` }} />
          <b style={{ bottom: `${o.y * 100}%` }} />
        </div>
        <div className="sk-fill"><i style={{ height: `${Math.max(0, Math.min(1, o.fill)) * 100}%` }} /></div>
        <Hex size={48} solid={o.hold}><b>{K(p.keyName)}</b></Hex>
      </div>
      <Tip>Hold {K(p.keyName)} to rise, let go to fall</Tip>
    </>
  );
};

const EveryPiece: React.FC<GameProps> = (p) => {
  const N = 4;
  const width = Math.min(70, p.size);
  const pieces = useMemo(() => Array.from({ length: N }, (_, i) => 45 + i * 80 + rand(-6, 78 - width - 4)), []);
  const hits = useRef<boolean[]>([]);
  const at = useRef(0);
  const g = useGame(
    p,
    (t) => {
      const v = (t * 1000) / (g.ms * 2);
      at.current = (p.demo ? v % 1 : Math.min(1, v)) * 360;
      if (p.demo) hits.current = pieces.map((a) => at.current > a + width / 2);
      else if (pieces.some((a, i) => !hits.current[i] && at.current > a + width)) g.end(false);
    },
    (key, up) => {
      if (up) return;
      const i = pieces.findIndex((a) => at.current >= a && at.current <= a + width);
      if (key !== p.keyName || i < 0 || hits.current[i]) return g.end(false);
      hits.current[i] = true;
      if (hits.current.filter(Boolean).length === N) g.end(true);
    },
  );
  const [x1, y1] = on(66, at.current);
  const [x2, y2] = on(96, at.current);
  return (
    <>
      <svg viewBox="0 0 200 200" className="sk-g">
        <circle cx="100" cy="100" r="98" className="sk-bg" />
        <circle cx="100" cy="100" r="80" className="sk-tr sk-thick" />
        {pieces.map((a, i) => (
          <path key={i} d={arc(80, a, a + width)} className={`sk-z sk-thick ${hits.current[i] ? "ok" : ""}`} />
        ))}
        <line x1={x1} y1={y1} x2={x2} y2={y2} className="sk-hand" />
        <Label>{K(p.keyName)}</Label>
        <Label y={130} cls="sm mu">{hits.current.filter(Boolean).length}/{N}</Label>
      </svg>
      <Tip>Press {K(p.keyName)} on every piece</Tip>
    </>
  );
};

const TwoRings: React.FC<GameProps> = (p) => {
  const pair = useMemo(() => {
    const own = [...new Set(p.keys ?? [])];
    return own.length > 1 ? [own[0], own[1]] : ["q", "e"];
  }, []);
  const width = p.size * 1.15;
  const zones = useMemo(() => [rand(110, 350 - width), rand(110, 350 - width)], []);
  const hits = useRef([false, false]);
  const at = useRef([0, 0]);
  const g = useGame(
    { ...p, keys: undefined },
    (t) => {
      const v = (t * 1000) / (g.ms * 1.35);
      at.current = [v * 360, v * 360 * 0.8];
      if (p.demo) at.current = at.current.map((a) => a % 360);
      else if (at.current.some((a, i) => !hits.current[i] && a > zones[i] + width)) g.end(false);
    },
    (key, up) => {
      const i = pair.indexOf(key);
      if (up || (i < 0 && p.keys && !p.keys.includes(key))) return;
      if (i < 0 || hits.current[i] || at.current[i] < zones[i] || at.current[i] > zones[i] + width) return g.end(false);
      hits.current[i] = true;
      if (hits.current.every(Boolean)) g.end(true);
    },
  );
  return (
    <>
      <svg viewBox="0 0 200 200" className="sk-g">
        <circle cx="100" cy="100" r="98" className="sk-bg" />
        {[84, 58].map((r, i) => {
          const [x, y] = on(r, at.current[i]);
          return (
            <g key={r} className={i ? "sk-second" : ""}>
              <circle cx="100" cy="100" r={r} className="sk-tr sk-thin" />
              <path d={arc(r, zones[i], zones[i] + width)} className={`sk-z sk-thin ${hits.current[i] ? "ok" : ""}`} />
              {!hits.current[i] && <circle cx={x} cy={y} r="8" className="sk-m" />}
            </g>
          );
        })}
        <Label x={83} cls="ac">{K(pair[0])}</Label>
        <g className="sk-second"><Label x={118} cls="ac">{K(pair[1])}</Label></g>
      </svg>
      <Tip>{K(pair[0])} for outside, {K(pair[1])} for inside</Tip>
    </>
  );
};

const Falling: React.FC<GameProps> = (p) => {
  const N = 5;
  const lanes = useMemo(() => {
    const own = [...new Set(p.keys ?? [])];
    return own.length > 1 ? own.slice(0, 4) : ["w", "a", "s", "d"];
  }, []);
  const notes = useMemo(() => {
    const out: { lane: number; at: number }[] = [];
    for (let i = 0; i < N; i++) out.push({ lane: Math.floor(Math.random() * lanes.length), at: 1.1 + i * 0.55 });
    return out;
  }, []);
  const hits = useRef(0);
  const now = useRef(0);
  const LINE = 0.78;
  const slack = 0.05 + p.size / 600;
  const y = (i: number) => LINE + (now.current - notes[i].at) * 0.75;
  const g = useGame(
    { ...p, keys: undefined },
    (t) => {
      now.current = t * Math.max(0.3, p.speed);
      if (p.demo) {
        now.current %= notes[N - 1].at + 0.6;
        hits.current = notes.filter((n) => n.at < now.current).length;
      } else if (hits.current < N && y(hits.current) > LINE + slack) g.end(false);
    },
    (key, up) => {
      const lane = lanes.indexOf(key);
      if (up || lane < 0) return;
      const i = hits.current;
      if (notes[i].lane !== lane || Math.abs(y(i) - LINE) > slack) return g.end(false);
      hits.current++;
      if (hits.current === N) g.end(true);
    },
  );
  const w = 200 / lanes.length;
  return (
    <>
      <div className="sk-fall">
        {lanes.slice(1).map((k, i) => <i key={k} style={{ left: (i + 1) * w }} />)}
        <span className="sk-line" style={{ top: (LINE - slack) * 190, height: slack * 380 }} />
        {lanes.map((k, i) => <em key={k} style={{ left: i * w, width: w }}>{K(k)}</em>)}
        {notes.map((n, i) =>
          i < hits.current || y(i) < -0.15 ? null : (
            <span key={i} className="sk-note" style={{ left: (n.lane + 0.5) * w, top: y(i) * 190 }}>
              <Hex size={34} solid={i === hits.current} quiet={i !== hits.current}><b>{K(lanes[n.lane])}</b></Hex>
            </span>
          ),
        )}
      </div>
      <Tip>Press the key on the line</Tip>
    </>
  );
};

const GAMES: Record<number, React.FC<GameProps>> = {
  1: OpenRing, 2: MovingKey, 3: HexTrack, 4: TickRing, 5: Shrink, 6: Needle, 8: KeepInside, 9: EveryPiece, 10: TwoRings, 11: Falling,
};

const SkillGame: React.FC<GameProps & { n: number }> = ({ n, ...rest }) => {
  const Game = GAMES[n] ?? OpenRing;
  return <div className="sk"><Game {...rest} /></div>;
};

export default SkillGame;
