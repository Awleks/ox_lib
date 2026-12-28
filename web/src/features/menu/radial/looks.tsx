import React, { useState } from "react";
import type { RadialMenuItem } from "../../../typings";
import { HEX, Hex, Ico } from "../../../skin/kit";

export const RADIAL_NAMES = [
  "Floating hexagons", "Slices", "One big hexagon", "Name in the middle", "Fan from the side", "Skewed wings",
  "Four diamonds", "Sub menu opens outside",
];

/** How many items fit on one page of each look. */
export const pageSize = (n: number) => (n === 7 ? 4 : 6);

export interface RadialLookProps {
  n: number;
  items: RadialMenuItem[];
  /** The menu this one was opened from. Only the last look shows it. */
  parent?: { items: RadialMenuItem[]; index: number };
  /** The middle button goes back instead of closing. */
  back?: boolean;
  onPick: (index: number) => void;
  onMiddle: () => void;
  closeLabel: string;
}

const pt = (r: number, deg: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)];
};
const sector = (r1: number, r2: number, a: number, b: number, gap = 3) => {
  // The gap is in pixels, so slices stay evenly apart from the inside to the outside.
  const o = (r: number) => (gap / 2 / r) * (180 / Math.PI);
  const big = b - a > 180 ? 1 : 0;
  return `M${pt(r2, a + o(r2))}A${r2} ${r2} 0 ${big} 1 ${pt(r2, b - o(r2))}L${pt(r1, b - o(r1))}A${r1} ${r1} 0 ${big} 0 ${pt(r1, a + o(r1))}Z`;
};
const poly = (pts: [number, number][]) => `M${pts.join("L")}Z`;
const shift = (d: [number, number][], x: number, y: number) => d.map(([a, b]) => [a + x, b + y] as [number, number]);

interface Shape {
  d: string;
  x: number;
  y: number;
  /** Widest the label may get. */
  w: number;
}

const HEXAGON = [0, 60, 120, 180, 240, 300].map((a) => pt(64, a));

const shapes = (n: number, count: number): Shape[] => {
  const slots = Math.max(count, 3);
  return Array.from({ length: count }, (_, i) => {
    if (n === 1) {
      const [x, y] = pt(118, i * 60 + 30);
      return { d: poly(shift(HEXAGON, x, y)), x, y, w: 96 };
    }
    if (n === 3) {
      const a = i * 60;
      const [x, y] = pt(112, a + 30);
      const [p, q, r, s] = [pt(188, a), pt(188, a + 60), pt(62, a + 60), pt(62, a)];
      const [gx, gy] = pt(4, a + 30);
      return { d: poly(shift([p, q, r, s], gx, gy)), x, y, w: 84 };
    }
    if (n === 7) {
      const [x, y] = pt(108, i * 90);
      return { d: poly(shift([[0, -98], [98, 0], [0, 98], [-98, 0]], x, y)), x, y, w: 104 };
    }
    const step = 360 / slots;
    const [r1, r2] = n === 4 ? [122, 190] : n === 8 ? [42, 116] : [54, 186];
    const [x, y] = pt(n === 8 ? 81 : n === 4 ? 156 : 126, i * step);
    return { d: sector(r1, r2, (i - 0.5) * step, (i + 0.5) * step, n === 4 ? 0 : 4), x, y, w: n === 8 ? 70 : 96 };
  });
};

const Label: React.FC<{ item: RadialMenuItem; s: Shape; on: boolean; iconOnly?: boolean }> = ({ item, s, on, iconOnly }) => (
  <span className={`rd-lb ${on ? "on" : ""}`} style={{ left: 200 + s.x, top: 200 + s.y, width: s.w }}>
    <RIcon item={item} />
    {!iconOnly && <span className={item.label.length > 15 ? "long" : ""}>{item.label}</span>}
  </span>
);

const RIcon: React.FC<{ item: RadialMenuItem }> = ({ item }) => {
  const size = (v?: number) => (v ? Math.min(Math.max(v, 0), 100) * 0.7 : undefined);
  return <Ico icon={item.icon} className="rd-ic" style={{ width: size(item.iconWidth), height: size(item.iconHeight) }} />;
};

/** The radial menu in one of the 8 looks. */
const RadialLook: React.FC<RadialLookProps> = ({ n, items, parent, back, onPick, onMiddle, closeLabel }) => {
  const [hover, setHover] = useState(-1);
  const over = (i: number) => ({ onMouseEnter: () => setHover(i), onMouseLeave: () => setHover(-1) });
  const middleIcon = <Ico icon={back ? "arrow-rotate-left" : "xmark"} />;

  if (n === 5 || n === 6) {
    const pill = (item: RadialMenuItem, i: number, style: React.CSSProperties) => (
      <button key={i} type="button" className="rd-pill rd" style={style} onClick={() => onPick(i)}>
        <span><RIcon item={item} />{item.label}</span>
      </button>
    );
    if (n === 5) {
      const step = Math.min(24, 100 / Math.max(1, items.length - 1));
      return (
        <div className="rd-box rd-5">
          <svg viewBox="0 0 400 400" aria-hidden><path d="M108 52A190 190 0 0 1 108 348" /></svg>
          <button type="button" className="rd-side rd" aria-label={closeLabel} onClick={onMiddle}>{middleIcon}</button>
          {items.map((item, i) => {
            const [x, y] = pt(232, 90 + (i - (items.length - 1) / 2) * step);
            return pill(item, i, { left: x - 10, top: 200 + y });
          })}
        </div>
      );
    }
    const right = Math.ceil(items.length / 2);
    return (
      <div className="rd-box rd-6">
        <button type="button" className="rd-mid rd" aria-label={closeLabel} onClick={onMiddle}><Hex size={74} bare w={3}>{middleIcon}</Hex></button>
        {items.map((item, i) => {
          const side = i < right;
          const k = side ? i - (right - 1) / 2 : (items.length - right - 1) / 2 - (i - right);
          const out = 52 - Math.abs(k) * 12;
          return pill(item, i, { top: 200 + k * 62, ...(side ? { left: 200 + out, ["--sk" as any]: "-14deg" } : { right: 200 + out, ["--sk" as any]: "14deg" }) });
        })}
      </div>
    );
  }

  const list = shapes(n, items.length);
  const nested = n === 8 && !!parent;
  const inner = nested ? shapes(8, parent!.items.length) : [];
  // Look 8 keeps the parent menu in the middle and opens the sub menu around the item it came from.
  const outer: Shape[] = nested
    ? items.map((_, i) => {
        const mid = (parent!.index * 360) / Math.max(3, parent!.items.length);
        const step = Math.min(46, 340 / items.length);
        const a = mid + (i - (items.length - 1) / 2) * step;
        const [x, y] = pt(159, a);
        return { d: sector(124, 194, a - step / 2, a + step / 2, 5), x, y, w: 74 };
      })
    : list;

  return (
    <div className={`rd-box rd-${n}`}>
      <svg viewBox="-200 -200 400 400" aria-hidden>
        {inner.map((s, i) => (
          <path key={`p${i}`} d={s.d} className={`rd-s rd-hit ${i === parent!.index ? "on" : "dim"}`} onClick={onMiddle} />
        ))}
        {outer.map((s, i) => (
          <path key={i} d={s.d} className={`rd-s rd-hit ${hover === i ? "on" : ""}`} {...over(i)} onClick={() => onPick(i)} />
        ))}
        {n === 4 && hover >= 0 && (() => {
          const step = 360 / Math.max(3, items.length);
          const [[x1, y1], [x2, y2]] = [pt(194, (hover - 0.45) * step), pt(194, (hover + 0.45) * step)];
          return <path d={`M${x1} ${y1}A194 194 0 0 1 ${x2} ${y2}`} className="rd-arc" />;
        })()}
        {n === 4 ? (
          <circle r="104" className="rd-s rd-hit rd-core" onClick={onMiddle} />
        ) : n !== 7 ? (
          <path
            d={HEX}
            transform={n === 1 ? "translate(-66.7 -66.7) scale(1.334)" : n === 8 ? "translate(-34 -34) scale(.68)" : "translate(-46 -46) scale(.92)"}
            className={`rd-s rd-hit rd-core ${n === 1 ? "rd-close" : ""}`}
            onClick={onMiddle}
          />
        ) : (
          <circle r="22" className="rd-s rd-hit rd-core" onClick={onMiddle} />
        )}
      </svg>
      {inner.map((s, i) => <Label key={`p${i}`} item={parent!.items[i]} s={s} on={i === parent!.index} />)}
      {outer.map((s, i) => <Label key={i} item={items[i]} s={s} on={hover === i} iconOnly={n === 4} />)}
      <span className={`rd-lb rd-c ${n === 1 ? "bad" : ""}`} style={{ left: 200, top: 200, width: 150 }}>
        {n === 4 && hover >= 0 ? <b>{items[hover]?.label}</b> : <>{middleIcon}{(n === 1 || n === 4) && <span>{closeLabel}</span>}</>}
      </span>
    </div>
  );
};

export default RadialLook;
