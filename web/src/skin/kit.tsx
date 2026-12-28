import React from "react";
import { DEFAULT_THEME } from "@mantine/core";
import { IconProp } from "@fortawesome/fontawesome-svg-core";
import LibIcon, { IconAnimation } from "../components/LibIcon";
import { isIconUrl } from "../utils/isIconUrl";
import { StyleId, ThemeConfig, toneVars } from "./config";
import { useSkin } from "./SkinProvider";

type Css = React.CSSProperties;
export const vars = (v: Record<string, string | number | undefined>) => v as Css;

/** Scripts pass Mantine names ("blue", "red.6") or any CSS colour. */
export const color = (name?: string): string | undefined => {
  if (!name) return undefined;
  const [key, shade] = name.split(".");
  return DEFAULT_THEME.colors[key]?.[Number(shade ?? 6) as 6] ?? name;
};

/** Colours one part, for example red for an error. */
export const tone = (c: string | undefined, cfg: ThemeConfig): Css => vars(toneVars(c || cfg.colors.accent, cfg.colors.panel));

export const Ico: React.FC<{
  icon?: IconProp | string;
  color?: string;
  animation?: IconAnimation;
  className?: string;
  style?: Css;
}> = ({ icon, color: c, animation, className, style }) => {
  if (!icon) return null;
  if (typeof icon === "string" && isIconUrl(icon)) return <img src={icon} alt="" className={`ico-img ${className ?? ""}`} />;
  return (
    <LibIcon icon={icon as IconProp} fixedWidth animation={animation} className={className} style={{ color: c, ...style }} />
  );
};

export const HEX = "M50 2 92 26V74L50 98 8 74V26Z";

/** Pointed-top hexagon. With `run` its outline empties over that time, with `value` it shows a share. */
export const Hex: React.FC<{
  size: number;
  solid?: boolean;
  quiet?: boolean;
  bare?: boolean;
  run?: number;
  value?: number;
  up?: boolean;
  w?: number;
  className?: string;
  children?: React.ReactNode;
}> = ({ size, solid, quiet, bare, run, value, up, w = 5, className, children }) => (
  <span
    className={`hx ${solid ? "hx-s" : ""} ${quiet ? "hx-q" : ""} ${bare ? "hx-b" : ""} ${className ?? ""}`}
    style={{ width: size, height: size, fontSize: size * 0.36 }}
  >
    <svg viewBox="0 0 100 100" aria-hidden>
      <path d={HEX} className="hx-f" />
      <path d={HEX} className="hx-l" strokeWidth={w} opacity={run || value !== undefined ? 0.25 : 1} />
      {(run || value !== undefined) && (
        <path
          d={HEX}
          pathLength={100}
          className={`hx-r ${run ? (up ? "run-up" : "run-down") : ""}`}
          strokeWidth={w}
          style={run ? vars({ "--dur": `${run}ms` }) : { strokeDashoffset: 100 - value! }}
        />
      )}
    </svg>
    <span className="hx-c">{children}</span>
  </span>
);

export const Ring: React.FC<{
  size: number;
  w?: number;
  run?: number;
  up?: boolean;
  value?: number;
  half?: boolean;
  children?: React.ReactNode;
}> = ({ size, w = 8, run, up, value, half, children }) => {
  const r = 50 - w / 2;
  const d = half ? `M${w / 2} 50A${r} ${r} 0 0 1 ${100 - w / 2} 50` : `M50 ${w / 2}A${r} ${r} 0 1 1 49.99 ${w / 2}`;
  return (
    <span className="rg" style={{ width: size, height: half ? size / 2 + 4 : size }}>
      <svg viewBox={half ? "0 0 100 54" : "0 0 100 100"} aria-hidden>
        <path d={d} className="rg-t" strokeWidth={w} />
        <path
          d={d}
          pathLength={100}
          className={`rg-v ${run ? (up ? "run-up" : "run-down") : ""}`}
          strokeWidth={w}
          style={run ? vars({ "--dur": `${run}ms` }) : { strokeDashoffset: 100 - (value ?? 100) }}
        />
      </svg>
      <span className="hx-c">{children}</span>
    </span>
  );
};

export type MeterKind = "line" | "blocks" | "slant" | "dots" | "ticks" | "pill" | "frame" | "hexes" | "middle";
/** Every bar in the UI. `run` plays it over that many milliseconds, otherwise it shows `value` (0 to 100). */
export const Meter: React.FC<{
  kind?: MeterKind;
  value?: number;
  run?: number;
  up?: boolean;
  n?: number;
  color?: string;
  className?: string;
  style?: Css;
}> = ({ kind = "line", value = 100, run, up, n = 20, color: c, className, style }) => {
  const v = Math.min(100, Math.max(0, value));
  return (
    <span className={`mt mt-${kind} ${className ?? ""}`} style={{ ...vars({ "--n": n, ...(c ? { "--c": c } : {}) }), ...style }}>
      <i />
      <b
        className={run ? (up ? "fill-up" : "fill-down") : ""}
        style={
          run
            ? vars({ "--dur": `${run}ms` })
            : { clipPath: kind === "middle" ? `inset(0 ${50 - v / 2}%)` : `inset(0 ${100 - v}% 0 0)` }
        }
      />
    </span>
  );
};

export const Key: React.FC<{ children: React.ReactNode; solid?: boolean }> = ({ children, solid }) => (
  <kbd className={`key ${solid ? "key-s" : ""}`}>{children}</kbd>
);

export const shapeTransform = ({ shape }: ThemeConfig): string | undefined => {
  const { skewX, skewY, turnX, turnY } = shape;
  const parts = [];
  if (turnX || turnY) parts.push("perspective(900px)", `rotateY(${turnX}deg)`, `rotateX(${turnY}deg)`);
  if (skewX || skewY) parts.push(`skew(${skewX}deg,${skewY}deg)`);
  return parts.join(" ") || undefined;
};

/** The box behind everything: corners, border, texture, copies, skew and 3D turn all live here. */
export const Panel: React.FC<{
  className?: string;
  style?: Css;
  bare?: boolean;
  flat?: boolean;
  children: React.ReactNode;
}> = ({ className, style, bare, flat, children }) => {
  const { cfg } = useSkin();
  const { copies, gap, texture } = cfg.shape;
  return (
    <div className={`pnl ${className ?? ""}`} style={{ transform: flat ? undefined : shapeTransform(cfg), ...style }}>
      {!bare && (
        <>
          {Array.from({ length: copies }, (_, i) => {
            const at = (copies - i) * gap;
            return <div key={i} className="bg bg-copy" style={{ transform: `translate(${at}px,${at}px)`, opacity: 0.55 - (copies - i) * 0.1 }} />;
          })}
          <div className={`bg bg-main tx-${texture}`} />
        </>
      )}
      <div className="pnl-in">{children}</div>
    </div>
  );
};

// ---- menu pieces, one look per style ----
const BARS: Record<StyleId, { kind: MeterKind; n: number }> = {
  hex: { kind: "line", n: 1 }, slant: { kind: "slant", n: 9 }, bracket: { kind: "ticks", n: 22 },
  float: { kind: "line", n: 1 }, cut: { kind: "blocks", n: 8 },
  orbit: { kind: "line", n: 1 }, rail: { kind: "line", n: 1 },
  outline: { kind: "frame", n: 1 }, glass: { kind: "pill", n: 1 },
};

export const MenuBar: React.FC<{ value: number; color?: string }> = ({ value, color: c }) => {
  const { cfg } = useSkin();
  const b = BARS[cfg.parts.bar];
  return <Meter kind={b.kind} n={b.n} value={value} color={c} className="row-bar" />;
};

const RowIcon: React.FC<{ icon?: IconProp | string; color?: string; animation?: IconAnimation; sel?: boolean; value?: number }> = ({
  icon, color: c, animation, sel, value,
}) => {
  const { cfg } = useSkin();
  const s = cfg.parts.icon;
  if (!icon && s !== "rail") return null;
  const ico = <Ico icon={icon} color={c} animation={animation} />;
  if (s === "hex") return <Hex size={34} quiet={!sel} className="ri">{ico}</Hex>;
  if (s === "orbit")
    return (
      <span className={`ri ri-orbit ${sel ? "on" : ""}`}>
        <Ring size={34} w={7} value={value ?? 100}>{ico}</Ring>
      </span>
    );
  return <span className={`ri ri-${s} ${sel ? "on" : ""}`}>{ico}</span>;
};

export interface RowProps {
  title: React.ReactNode;
  desc?: React.ReactNode;
  icon?: IconProp | string;
  iconColor?: string;
  iconAnimation?: IconAnimation;
  /** Text or control on the right. */
  right?: React.ReactNode;
  bar?: number;
  barColor?: string;
  sel?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Position in the list, from 0 to 1, for the curve. */
  at?: number;
}

export const Row = React.forwardRef<HTMLDivElement, RowProps & Omit<React.HTMLAttributes<HTMLDivElement>, "title">>(
  ({ title, desc, icon, iconColor, iconAnimation, right, bar, barColor, sel, disabled, readOnly, at = 0.5, className, style, ...rest }, ref) => {
    const { cfg } = useSkin();
    const bend = cfg.shape.curve * 0.5 * (1 - (at * 2 - 1) ** 2);
    return (
      <div
        ref={ref}
        className={`row rw-${cfg.parts.row} ${sel ? "sel" : ""} ${disabled ? "off" : ""} ${readOnly ? "ro" : ""} ${className ?? ""}`}
        style={{ ...vars({ "--bend": `${bend.toFixed(1)}px` }), ...style }}
        {...rest}
      >
        <RowIcon icon={icon} color={iconColor} animation={iconAnimation} sel={sel} value={bar} />
        <div className="row-b">
          <div className="row-t up">
            <div className="row-n">{title}</div>
            {desc && <div className="row-d">{desc}</div>}
            {bar !== undefined && desc && <MenuBar value={bar} color={barColor} />}
          </div>
          {bar !== undefined && !desc && <MenuBar value={bar} color={barColor} />}
          {right !== undefined && <div className="row-r up">{right}</div>}
        </div>
      </div>
    );
  },
);

export const Toggle: React.FC<{ on: boolean }> = ({ on }) => {
  const { cfg } = useSkin();
  const s = cfg.parts.row;
  if (s === "glass" || s === "float" || s === "orbit") return <span className={`sw ${on ? "on" : ""}`} />;
  return <span className={`cb ${on ? "on" : ""}`}>{on && <LibIcon icon="check" />}</span>;
};

export const MenuHead: React.FC<{
  title: React.ReactNode;
  icon?: IconProp;
  note?: React.ReactNode;
  left?: React.ReactNode;
  right?: React.ReactNode;
}> = ({ title, icon, note, left, right }) => {
  const { cfg } = useSkin();
  const s = cfg.parts.header;
  return (
    <div className={`hd hd-${s}`}>
      {left}
      {s === "hex" && icon && !left && <Hex size={38} className="hd-i">{<LibIcon icon={icon} />}</Hex>}
      <div className="hd-t up">{title}</div>
      {note && <div className="hd-n up">{note}</div>}
      {right}
      {s === "hex" && <i className="hd-line" />}
    </div>
  );
};

/** A menu with the player's five menu parts. */
export const MenuBox: React.FC<{ className?: string; style?: Css; solid?: boolean; children: React.ReactNode }> = ({
  className, style, solid, children,
}) => {
  const { cfg } = useSkin();
  const { panel } = cfg.parts;
  const bare = !solid && (panel === "slant" || panel === "float") && !cfg.shape.corners;
  return (
    <Panel bare={bare} className={`menu pn-${panel} ${cfg.parts.icon === "rail" ? "has-rail" : ""} ${className ?? ""}`} style={style}>
      {children}
    </Panel>
  );
};

/** The small vehicle menu used on every theme card. */
export const MenuPreview: React.FC<{ scale?: number; rows?: number }> = ({ scale = 1, rows = 3 }) => (
  <div className="preview" style={{ transform: `scale(${scale})` }}>
    <MenuBox style={{ width: 320 }}>
      <MenuHead title="Vehicle menu" icon="car" />
      <div className="rows">
        <Row title="Lock doors" icon="lock" right={<Toggle on />} at={0} />
        <Row title="Radio" icon="radio" right={<><LibIcon icon="chevron-left" /> LS Rock <LibIcon icon="chevron-right" /></>} sel at={1 / rows} />
        <Row title="Engine" icon="wrench" bar={70} at={2 / rows} />
        {rows > 3 && <Row title="Garage" desc="Store it or take another one" icon="warehouse" right={<LibIcon icon="chevron-right" />} at={1} />}
      </div>
    </MenuBox>
  </div>
);

export const Btn: React.FC<{ kind?: "main" | "plain" } & React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  kind = "plain", className, children, ...rest
}) => (
  <button type="button" className={`btn btn-${kind} ${className ?? ""}`} {...rest}>
    <span className="up">{children}</span>
  </button>
);
