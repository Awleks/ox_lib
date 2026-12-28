import React, { useEffect, useRef, useState } from "react";
import { TextInput } from "@mantine/core";
import {
  applyStyle, CORNER_KINDS, Corner, Corners, EFFECTS, EffectId, FONTS, FontId, fromCode, LockId, LOCKS, MENU_PARTS,
  PANELS, Place, PLACE_ZERO, PlaceId, PLACES, PRESETS, ProfileId, STYLE_INFO, STYLES, StyleId, TEXTURES, ThemeConfig, toCode, WHENS,
} from "../../skin/config";
import { CALM, GameState, liveClasses, withLive } from "../../skin/live";
import { Btn } from "../../skin/kit";
import { Skin, useSkin } from "../../skin/SkinProvider";
import { playSound } from "../../skin/sound";
import { setClipboard } from "../../utils/setClipboard";
import LibIcon from "../../components/LibIcon";
import { PointerPreview, TargetPreview } from "../target";
import { EYES, LISTS, POINTERS } from "../target/looks";
import { Choice, Colour, Group, Slider, Switch } from "./controls";
import { MenuCard, PART_KEYS, PART_TITLES, PartKey, Fit, Scene, valueName, valuesOf } from "./samples";

type Section = "colors" | "text" | "shape" | "motion" | "sound" | "target";

/** Changes one section of the player's theme. */
const useEdit = () => {
  const s = useSkin();
  const edit = <K extends Section>(key: K, part: Partial<ThemeConfig[K]>) =>
    s.setBase({ ...s.mine, [key]: { ...s.mine[key], ...part } });
  return { ...s, edit };
};

const Split: React.FC<{ children: React.ReactNode; only?: PartKey; game?: GameState }> = ({ children, only, game }) => {
  const { base: shown } = useSkin();
  return (
    <div className="pk-split">
      <div className="pk-scroll">{children}</div>
      <Scene only={only} cfg={game ? withLive(shown, game) : shown} className={game ? liveClasses(shown, game) : ""} />
    </div>
  );
};

export const StylesPage: React.FC = () => {
  const { mine, base, server, setBase } = useSkin();
  return (
    <div className="pk-scroll pk-cards">
      {STYLES.map((id) => {
        const locked = server.locks.style || !server.styles.includes(id);
        const on = base.style === id && MENU_PARTS.every((p) => base.parts[p] === id);
        return (
          <button key={id} type="button" className={`pk-card ${on ? "on" : ""}`} aria-pressed={on} disabled={locked} onClick={() => setBase(applyStyle(mine, id))}>
            <MenuCard cfg={applyStyle(base, id)} />
            <span><b>{STYLE_INFO[id].name}</b><small>{locked ? "Not allowed on this server" : STYLE_INFO[id].note}</small></span>
          </button>
        );
      })}
    </div>
  );
};

export const MixPage: React.FC = () => {
  const { mine, base, server, setBase } = useSkin();
  const [only, setOnly] = useState<PartKey>();
  const allowed = (part: PartKey) =>
    valuesOf(part).filter((v) => typeof v === "number" || server.styles.includes(v as StyleId));
  const put = (part: PartKey, value: string | number) => ({ [part]: value }) as Partial<ThemeConfig["parts"]>;
  const step = (part: PartKey, by: number) => {
    const list = allowed(part);
    const at = list.indexOf(base.parts[part]);
    setOnly(part);
    setBase({ ...mine, parts: { ...mine.parts, ...put(part, list[(at + by + list.length) % list.length]) } });
  };
  const shuffle = () => {
    setOnly(undefined);
    const any = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
    const parts = Object.assign({}, mine.parts, ...PART_KEYS.map((p) => put(p, any(allowed(p)))));
    setBase({
      ...mine, parts,
      colors: { ...mine.colors, accent: any(Object.values(PRESETS)) },
      text: { ...mine.text, font: any(Object.keys(FONTS) as FontId[]) },
    });
  };
  return (
    <Split only={only}>
      <Group title="Every part from another style" locked={server.locks.style}>
        {PART_KEYS.map((part) => {
          const value = base.parts[part];
          const locked = part === "skill" && server.locks.skill;
          return (
            <div key={part} className="pk-line">
              <span>{PART_TITLES[part]}</span>
              <div className="pk-step">
                <button type="button" disabled={locked} aria-label={`Previous: ${PART_TITLES[part]}`} onClick={() => step(part, -1)}><LibIcon icon="chevron-left" /></button>
                <output>{locked && <LibIcon icon="lock" />} {valueName(part, value)}</output>
                <button type="button" disabled={locked} aria-label={`Next: ${PART_TITLES[part]}`} onClick={() => step(part, 1)}><LibIcon icon="chevron-right" /></button>
              </div>
            </div>
          );
        })}
        <Btn onClick={shuffle}><LibIcon icon="shuffle" /> Surprise me</Btn>
      </Group>
    </Split>
  );
};

const CORNER_NAMES = ["Top left", "Top right", "Bottom right", "Bottom left"];
const TEXTURE_NAMES = { none: "None", dots: "Dots", lines: "Lines", grid: "Grid", scan: "Scan", cross: "Cross" };

export const ShapePage: React.FC = () => {
  const { mine, base, server, edit } = useEdit();
  const [at, setAt] = useState(-1);
  const s = base.shape;
  const corners = s.corners ?? STYLE_INFO[base.parts.panel].corners;
  const shown = corners[Math.max(0, at)];
  const setCorner = (part: Partial<Corner>) =>
    edit("shape", { corners: corners.map((x, i) => (at < 0 || at === i ? { ...(at < 0 ? shown : x), ...part } : x)) as Corners });
  const slide = (label: string, key: "skewX" | "skewY" | "turnX" | "turnY" | "curve" | "border" | "copies" | "gap" | "shadow", min: number, max: number, unit = "", step = 1) => (
    <Slider label={label} value={s[key]} min={min} max={max} step={step} unit={unit} onChange={(v) => edit("shape", { [key]: v })} />
  );
  return (
    <Split>
      <Group title="Skew and turn" locked={server.locks.shape}>
        {slide("Skew sideways", "skewX", -25, 25, "°")}
        {slide("Skew up and down", "skewY", -10, 10, "°")}
        {slide("Turn left or right", "turnX", -45, 45, "°")}
        {slide("Tip back or forward", "turnY", -45, 45, "°")}
        {slide("Bend the rows", "curve", 0, 100, "%")}
        <Switch label="Keep text straight" note="Only the boxes lean" on={s.upright} onChange={(upright) => edit("shape", { upright })} />
        <Btn onClick={() => edit("shape", { skewX: 0, skewY: 0, turnX: 0, turnY: 0, curve: 0 })}>Set all to zero</Btn>
      </Group>
      <Group title="Corners" locked={server.locks.shape}>
        <Choice label="Which one" value={String(at)} options={[["-1", "All"], ...CORNER_NAMES.map((n, i) => [String(i), n] as const)]} onChange={(v) => setAt(+v)} />
        <Choice
          label="Shape" value={shown.k} options={CORNER_KINDS.map((k) => [k, { round: "Round", cut: "Cut", notch: "Notch", square: "Square" }[k]] as const)}
          onChange={(k) => setCorner({ k, s: k !== "square" && !shown.s ? 14 : shown.s })}
        />
        <Slider label="Size" value={shown.s} min={0} max={40} unit="px" onChange={(v) => setCorner({ s: v })} />
        {mine.shape.corners && <Btn onClick={() => edit("shape", { corners: null })}>Back to the style's corners</Btn>}
      </Group>
      <Group title="Lines, copies and texture" locked={server.locks.shape}>
        {slide("Border", "border", 0, 4, "px", 0.5)}
        {slide("Echo copies behind", "copies", 0, 4)}
        {slide("Space between copies", "gap", 2, 24, "px")}
        {slide("Shadow", "shadow", 0, 100, "%")}
        <Choice label="Texture" value={s.texture} options={TEXTURES.map((t) => [t, TEXTURE_NAMES[t]] as const)} onChange={(texture) => edit("shape", { texture })} />
      </Group>
    </Split>
  );
};

export const ColourPage: React.FC = () => {
  const { base, server, edit } = useEdit();
  const { colors: c, text: t, motion: m, sound: so } = base;
  const { locks } = server;
  return (
    <Split>
      <Group title="Colours" locked={locks.colors}>
        <Colour label="Accent" value={c.accent} presets={Object.values(PRESETS)} disabled={locks.colors} onChange={(accent) => edit("colors", { accent })} />
        <Colour label="Background" value={c.panel} presets={PANELS} disabled={locks.colors} onChange={(panel) => edit("colors", { panel })} />
      </Group>
      <Group title="See-through and glow">
        <Slider label="Solid background" value={c.opacity} min={30} max={100} unit="%" onChange={(opacity) => edit("colors", { opacity })} />
        <Slider label="Glow" value={c.glow} min={0} max={100} unit="%" onChange={(glow) => edit("colors", { glow })} />
      </Group>
      <Group title="Message colours" locked={locks.messages}>
        <Colour label="Success" value={c.ok} disabled={locks.messages} onChange={(ok) => edit("colors", { ok })} />
        <Colour label="Warning" value={c.warn} disabled={locks.messages} onChange={(warn) => edit("colors", { warn })} />
        <Colour label="Error" value={c.bad} disabled={locks.messages} onChange={(bad) => edit("colors", { bad })} />
      </Group>
      <Group title="Colour blind help">
        <Choice label="Hard to tell apart" value={c.blind} options={[["off", "Off"], ["redgreen", "Red and green"], ["blueyellow", "Blue and yellow"]]} onChange={(blind) => edit("colors", { blind })} />
      </Group>
      <Group title="Text">
        <div className="pk-fonts">
          {(Object.keys(FONTS) as FontId[]).map((f) => (
            <button key={f} type="button" aria-pressed={f === t.font} disabled={locks.style} className={f === t.font ? "on" : ""} style={{ fontFamily: `"${FONTS[f][1]}"` }} onClick={() => edit("text", { font: f })}>{FONTS[f][0]}</button>
          ))}
        </div>
        <Slider label="Size" value={t.size} min={80} max={150} step={5} unit="%" onChange={(size) => edit("text", { size })} />
        <Slider label="Letter spacing" value={t.spacing} min={-1} max={3} step={0.25} unit="px" onChange={(spacing) => edit("text", { spacing })} />
        <Choice label="Rows" value={t.rows} options={[["tight", "Tight"], ["normal", "Normal"], ["roomy", "Roomy"]]} onChange={(rows) => edit("text", { rows })} />
        <Switch label="Bold titles" on={t.bold} onChange={(bold) => edit("text", { bold })} />
        <Switch label="Slanted text" on={t.slanted} onChange={(slanted) => edit("text", { slanted })} />
      </Group>
      <Group title="Movement and sound">
        <Choice label="How things appear" value={m.enter} options={[["slide", "Slide"], ["fade", "Fade"], ["pop", "Pop"], ["flip", "Flip"]]} onChange={(enter) => edit("motion", { enter })} />
        <Slider label="Speed" value={m.speed} min={0.5} max={2} step={0.1} unit="x" onChange={(speed) => edit("motion", { speed })} />
        <Switch label="Less movement" note="For people who get dizzy" on={m.less} onChange={(less) => edit("motion", { less })} />
        <Choice
          label="Sound" value={so.set} options={[["none", "None"], ["soft", "Soft"], ["click", "Click"], ["deep", "Deep"]]}
          onChange={(set) => { edit("sound", { set }); playSound({ ...so, set }); }}
        />
        <Slider label="Volume" value={so.volume} min={0} max={100} unit="%" onChange={(volume) => edit("sound", { volume })} />
      </Group>
    </Split>
  );
};

/** Where each part normally sits and how big it is, as a share of the screen. */
const SPOTS: Record<PlaceId, { name: string; x: number; y: number; w: number; h: number }> = {
  notify: { name: "Notifications", x: 0.81, y: 0.02, w: 0.18, h: 0.09 },
  context: { name: "Context menu", x: 0.56, y: 0.15, w: 0.19, h: 0.4 },
  menu: { name: "List menu", x: 0.01, y: 0.02, w: 0.2, h: 0.36 },
  progress: { name: "Progress", x: 0.41, y: 0.87, w: 0.18, h: 0.06 },
  prompt: { name: "Text prompt", x: 0.87, y: 0.47, w: 0.12, h: 0.06 },
  skill: { name: "Skill check", x: 0.44, y: 0.4, w: 0.12, h: 0.2 },
  radial: { name: "Radial menu", x: 0.4, y: 0.32, w: 0.2, h: 0.36 },
};

export const LayoutPage: React.FC = () => {
  const { mine, base, server, setBase } = useSkin();
  const [profile, setProfile] = useState<ProfileId>("foot");
  const [sel, setSel] = useState<PlaceId>("notify");
  const screen = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; from: Place } | null>(null);
  const locked = server.locks.layout;
  const at = (id: PlaceId): Place => base.layout[profile]?.[id] ?? base.layout.foot?.[id] ?? PLACE_ZERO;
  const put = (id: PlaceId, part: Partial<Place>) =>
    !locked && setBase({ ...mine, layout: { ...mine.layout, [profile]: { ...mine.layout[profile], [id]: { ...at(id), ...part } } } });
  // Stays on the screen, whatever the size of the part.
  const move = (id: PlaceId, x: number, y: number) => {
    const s = SPOTS[id];
    const keep = (v: number, start: number, size: number) => +Math.min(1 - size - start, Math.max(-start, v)).toFixed(4);
    put(id, { x: keep(x, s.x, s.w), y: keep(y, s.y, s.h) });
  };
  const p = at(sel);
  const reset = () => {
    const layout = { ...mine.layout };
    delete layout[profile];
    setBase({ ...mine, layout });
  };
  return (
    <div className="pk-layout">
      <div className="pk-screen" ref={screen}>
        {PLACES.map((id) => {
          const s = SPOTS[id];
          const q = at(id);
          return (
            <button
              key={id} type="button" disabled={locked} aria-pressed={id === sel} className={id === sel ? "on" : ""}
              style={{
                left: `${(s.x + q.x) * 100}%`, top: `${(s.y + q.y) * 100}%`, width: `${s.w * 100}%`, height: `${s.h * 100}%`,
                transform: `scale(${q.scale / 100}) skewX(${q.skew}deg)`, opacity: Math.max(0.35, q.opacity / 100),
              }}
              onPointerDown={(e) => {
                setSel(id);
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { x: e.clientX, y: e.clientY, from: q };
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (!d) return;
                const box = screen.current!.getBoundingClientRect();
                move(id, d.from.x + (e.clientX - d.x) / box.width, d.from.y + (e.clientY - d.y) / box.height);
              }}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
              onFocus={() => setSel(id)}
              onKeyDown={(e) => {
                const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
                if (!by) return;
                e.preventDefault();
                move(id, q.x + by[0] * 0.01, q.y + by[1] * 0.01);
              }}
            >
              {s.name}
            </button>
          );
        })}
      </div>
      <Group title={SPOTS[sel].name} locked={locked}>
        <Choice label="Layout for" value={profile} options={[["foot", "On foot"], ["car", "In a car"], ["boat", "In a boat"]]} onChange={setProfile} />
        <Slider label="Size" value={p.scale} min={50} max={200} step={5} unit="%" onChange={(scale) => put(sel, { scale })} />
        <Slider label="Skew" value={p.skew} min={-25} max={25} unit="°" onChange={(skew) => put(sel, { skew })} />
        <Slider label="Visible" value={p.opacity} min={20} max={100} step={5} unit="%" onChange={(opacity) => put(sel, { opacity })} />
        <div className="pk-btns">
          <Btn onClick={() => put(sel, PLACE_ZERO)}>Reset this part</Btn>
          <Btn onClick={reset}>Reset all</Btn>
        </div>
      </Group>
    </div>
  );
};

/** What each effect does, and a game moment that shows it. */
const Stepper: React.FC<{ label: string; names: Record<number, string>; value: number; onChange: (v: number) => void }> = ({ label, names, value, onChange }) => {
  const n = Object.keys(names).length;
  return (
    <div className="pk-line">
      <span>{label}</span>
      <div className="pk-step">
        <button type="button" aria-label={`Previous: ${label}`} onClick={() => onChange(((value + n - 2) % n) + 1)}><LibIcon icon="chevron-left" /></button>
        <output>{names[value]}</output>
        <button type="button" aria-label={`Next: ${label}`} onClick={() => onChange((value % n) + 1)}><LibIcon icon="chevron-right" /></button>
      </div>
    </div>
  );
};

export const TargetPage: React.FC = () => {
  const { base, server, edit } = useEdit();
  const { locks } = server;
  const t = base.target;
  return (
    <div className="pk-split">
      <div className="pk-scroll">
        <Group title="Colours and shape" locked={locks.style || locks.colors}>
          <Switch
            label="Follow my theme" note="Colours, font, corners and skew come from your theme. Off gives each list its own."
            on={t.follow} onChange={(follow) => edit("target", { follow })}
          />
        </Group>
        <Group title="List, eye and pointer" locked={locks.style}>
          <div className="pk-lists">
            {Object.entries(LISTS).map(([id, l]) => (
              <button key={id} type="button" className={+id === t.list ? "on" : ""} aria-pressed={+id === t.list} aria-label={l.name} title={l.name} onClick={() => edit("target", { list: +id })}>
                {/* Each in its own colour, so they are easy to tell apart. */}
                <Skin cfg={{ ...base, target: { ...t, list: +id, follow: false } }} className="scene"><Fit w={390} h={150}><TargetPreview cfg={{ ...base, target: { ...t, list: +id, follow: false } }} /></Fit></Skin>
              </button>
            ))}
          </div>
          <Stepper label="Target list" names={LIST_NAMES} value={t.list} onChange={(list) => edit("target", { list })} />
          <Stepper label="Eye" names={EYES} value={t.eye} onChange={(eye) => edit("target", { eye })} />
          <Stepper label="Mouse pointer" names={POINTERS} value={t.pointer} onChange={(pointer) => edit("target", { pointer })} />
        </Group>
        <Group title="Keys">
          <Switch label="Show number keys" note="Press 1 to 9 to pick a row without the mouse" on={t.keys} onChange={(keys) => edit("target", { keys })} />
        </Group>
      </div>
      <Skin cfg={base} className="scene pk-target">
        <Fit w={400} h={190} max={1.5}><TargetPreview cfg={base} /></Fit>
        <PointerPreview cfg={base} />
      </Skin>
    </div>
  );
};
const LIST_NAMES = Object.fromEntries(Object.entries(LISTS).map(([id, l]) => [id, l.name]));

const EFFECT_INFO: Record<EffectId, [string, string, Partial<GameState>]> = {
  matchCar: ["Match my car", "Takes the paint colour of the car you drive", { vehicle: "car", carColor: "#FF4D2E" }],
  lean: ["Lean with speed", "Leans more the faster you drive", { vehicle: "car", speed: 170 }],
  pulse: ["Heartbeat", "Pulses red when you are badly hurt", { health: 15 }],
  sway: ["Move with the camera", "Drifts a little when you look around", { lookX: 1, lookY: 0.4 }],
  daynight: ["Day and night", "Warmer and softer after dark", { hour: 23 }],
  area: ["Colour per area", "Every part of the map has its own colour", { zone: "VINE" }],
  music: ["Radio beat", "Pulses while the car radio plays", { vehicle: "car", radio: true }],
  aim: ["Fade while aiming", "Gets out of the way when you aim", { aiming: true }],
  glitch: ["Glitch when hit", "A short flicker when you take damage", { hits: 1 }],
  fuel: ["Fade with fuel", "Loses colour as the tank empties", { vehicle: "car", fuel: 6 }],
  idle: ["Slow breathing", "The glow breathes while nothing happens", {}],
  signal: ["Bad signal indoors", "Light static while you are inside", { indoors: true }],
};
const WHEN_NAMES: Record<(typeof WHENS)[number], [string, Partial<GameState>]> = {
  car: ["In a car", { vehicle: "car" }],
  boat: ["In a boat", { vehicle: "boat" }],
  night: ["At night", { hour: 23 }],
  aiming: ["While aiming", { aiming: true }],
  indoors: ["Indoors", { indoors: true }],
  lowhealth: ["Badly hurt", { health: 15 }],
};

export const LivePage: React.FC = () => {
  const { mine, base, server, setBase } = useSkin();
  const [game, setGame] = useState<GameState>(CALM);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Shows the moment in the preview only; the real game state is left alone.
  const demo = (g: Partial<GameState>) => {
    clearTimeout(timer.current);
    setGame({ ...CALM, ...g });
    timer.current = window.setTimeout(() => setGame(CALM), 3500);
  };
  const locked = server.locks.live;
  const setRule = (i: number, part: Partial<ThemeConfig["rules"][number]>) =>
    setBase({ ...mine, rules: mine.rules.map((r, n) => (n === i ? { ...r, ...part } : r)) });
  const next = <T,>(list: readonly T[], v: T) => list[(list.indexOf(v) + 1) % list.length];
  return (
    <Split game={game}>
      <Group title="React to the game" note="Turn one on to see it in the preview for a moment." locked={locked}>
        <div className="pk-two">
          {EFFECTS.map((e) => (
            <Switch
              key={e} label={EFFECT_INFO[e][0]} note={EFFECT_INFO[e][1]} on={base.live[e]}
              onChange={(on) => { setBase({ ...mine, live: { ...mine.live, [e]: on } }); demo(on ? EFFECT_INFO[e][2] : {}); }}
            />
          ))}
        </div>
      </Group>
      <Group title="Change style by itself" note="The first line that fits wins. Click a choice to change it." locked={locked}>
        {base.rules.map((r, i) => (
          <div key={i} className="pk-rule">
            <Btn onClick={() => { const when = next(WHENS, r.when); setRule(i, { when }); demo(WHEN_NAMES[when][1]); }}>{WHEN_NAMES[r.when][0]}</Btn>
            <span>use</span>
            <Btn onClick={() => { const style = next(server.styles, r.style); setRule(i, { style, accent: STYLE_INFO[style].accent }); demo(WHEN_NAMES[r.when][1]); }}>{STYLE_INFO[r.style].name}</Btn>
            <Colour label="" value={r.accent} disabled={locked} onChange={(accent) => setRule(i, { accent })} />
            <button type="button" className="pk-ic" aria-label="Remove this rule" onClick={() => setBase({ ...mine, rules: mine.rules.filter((_, n) => n !== i) })}><LibIcon icon="trash" /></button>
          </div>
        ))}
        {base.rules.length < 8 && (
          <Btn onClick={() => {
            const style = server.styles.find((x) => x !== base.style) ?? base.style;
            const when = WHENS.find((w) => !mine.rules.some((r) => r.when === w)) ?? "car";
            setBase({ ...mine, rules: [...mine.rules, { when, style, accent: STYLE_INFO[style].accent }] });
            demo(WHEN_NAMES[when][1]);
          }}><LibIcon icon="plus" /> Add a rule</Btn>
        )}
      </Group>
    </Split>
  );
};

const NameInput: React.FC<{ label: string; value: string; max?: number; placeholder?: string; error?: string; onChange: (v: string) => void }> = ({ label, max = 32, onChange, ...rest }) => (
  <TextInput className="pk-input" aria-label={label} maxLength={max} {...rest} onChange={(e) => onChange(e.currentTarget.value)} />
);

export const SavedPage: React.FC = () => {
  // The player's own theme, without this server's locks, because the code is for other servers too.
  const { mine, saved, setSaved, setBase, history } = useSkin();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [bad, setBad] = useState(false);
  const [copied, setCopied] = useState("");
  const copy = (id: string, theme: ThemeConfig) => { setClipboard(toCode(theme)); setCopied(id); };
  const load = () => {
    const theme = fromCode(code);
    setBad(!theme);
    if (!theme) return;
    setBase(theme);
    setCode("");
  };
  return (
    <div className="pk-scroll">
      <div className="pk-two fields">
        <Group title="Save this theme">
          <div className="pk-btns">
            <NameInput label="Theme name" placeholder="Night drive" value={name} onChange={setName} />
            <Btn kind="main" disabled={!name.trim() || saved.length >= 30} onClick={() => { setSaved([{ name: name.trim(), theme: mine }, ...saved]); setName(""); }}>Save</Btn>
          </div>
          {saved.length >= 30 && <p>That is 30 themes, the most you can keep. Delete one first.</p>}
        </Group>
        <Group title="Theme code" note="Your whole theme in one code. It works on every server that has this menu.">
          <div className="pk-btns">
            <output className="pk-code" aria-label="Your theme code">{toCode(mine)}</output>
            <Btn onClick={() => copy(toCode(mine), mine)}>{copied === toCode(mine) ? "Copied" : "Copy code"}</Btn>
          </div>
          <div className="pk-btns">
            <NameInput label="Theme code" placeholder="Paste a code here" value={code} max={9000} error={bad ? "This code is not complete. Copy it again and paste all of it." : undefined} onChange={(v) => { setCode(v); setBad(false); }} />
            <Btn kind="main" disabled={!code.trim()} onClick={load}>Use code</Btn>
          </div>
        </Group>
      </div>
      <h3>Your themes</h3>
      {!saved.length && <p className="pk-empty">Nothing saved yet. Give the theme you have on now a name above.</p>}
      <div className="pk-cards">
        {saved.map((s, i) => (
          <div key={i} className="pk-card">
            <MenuCard cfg={s.theme} />
            <span><b>{s.name}</b></span>
            <div className="pk-btns">
              <Btn kind="main" onClick={() => setBase(s.theme)}>Use</Btn>
              <Btn onClick={() => copy(`s${i}`, s.theme)}>{copied === `s${i}` ? "Copied" : "Copy code"}</Btn>
              <button type="button" className="pk-ic" aria-label={`Delete ${s.name}`} onClick={() => { setSaved(saved.filter((_, n) => n !== i)); setCopied(""); }}><LibIcon icon="trash" /></button>
            </div>
          </div>
        ))}
      </div>
      {history.length > 0 && (
        <>
          <h3>Go back to an earlier look</h3>
          <div className="pk-cards">
            {history.map((h, i) => (
              <button key={i} type="button" className="pk-card" onClick={() => setBase(h)}>
                <MenuCard cfg={h} />
                <span><b>{STYLE_INFO[h.style].name}</b><small>{i === 0 ? "Last look" : `${i + 1} changes ago`}</small></span>
              </button>
            ))}
          </div>
        </>
      )}
      <Btn onClick={() => setBase(null)} disabled={!mine}>Use the server's theme</Btn>
    </div>
  );
};

const LOCK_NAMES: Record<LockId, [string, string]> = {
  style: ["Menu style", "Players keep your style"],
  colors: ["Colours", "Players keep your accent and background"],
  shape: ["Shape and skew", "No skew, corners or texture changes"],
  layout: ["Layout", "Nobody moves or resizes parts"],
  live: ["Live effects", "Only the effects you turned on"],
  messages: ["Message colours", "Success, warning and error look the same for all"],
  skill: ["Skill check", "Some are easier than others, so this keeps it fair"],
};

export const ServerPage: React.FC = () => {
  const { mine, server, setServer } = useSkin();
  const [draft, setDraft] = useState(server);
  const [group, setGroup] = useState("");
  const [state, setState] = useState<"" | "busy" | "done" | "fail">("");
  const change = (part: Partial<typeof draft>) => { setDraft({ ...draft, ...part }); setState(""); };
  const publish = async () => {
    setState("busy");
    setState((await setServer({ ...draft, name: draft.name.trim() || "Server theme" })) ? "done" : "fail");
  };
  return (
    <div className="pk-scroll">
      <div className="pk-two fields">
        <Group title="Main theme" note="Every player sees this until they pick their own.">
          <MenuCard cfg={draft.theme} />
          <NameInput label="Name of the server theme" value={draft.name} onChange={(name) => change({ name })} />
          <Btn onClick={() => change({ theme: mine })}>Take the theme I have on now</Btn>
        </Group>
        <Group title="What players may not change">
          {LOCKS.map((l) => (
            <Switch key={l} label={LOCK_NAMES[l][0]} note={LOCK_NAMES[l][1]} on={draft.locks[l]} onChange={(on) => change({ locks: { ...draft.locks, [l]: on } })} />
          ))}
        </Group>
        <Group title="Styles players can pick">
          <div className="pk-chips">
            {STYLES.map((id) => {
              const on = draft.styles.includes(id);
              return (
                <button key={id} type="button" aria-pressed={on} className={on ? "on" : ""} disabled={on && draft.styles.length === 1}
                  onClick={() => change({ styles: STYLES.filter((x) => (x === id ? !on : draft.styles.includes(x))) })}>{STYLE_INFO[id].name}</button>
              );
            })}
          </div>
        </Group>
        <Group title="Own theme for a job or gang" note="Use the job name from your framework, such as police.">
          {draft.groups.map((g) => (
            <div key={g.group} className="pk-line">
              <span><b>{g.group}</b> {STYLE_INFO[g.theme.style].name}</span>
              <button type="button" className="pk-ic" aria-label={`Remove ${g.group}`} onClick={() => change({ groups: draft.groups.filter((x) => x !== g) })}><LibIcon icon="trash" /></button>
            </div>
          ))}
          <div className="pk-btns">
            <NameInput label="Job or gang name" placeholder="police" value={group} onChange={setGroup} />
            <Btn
              disabled={!group.trim() || draft.groups.length >= 40}
              onClick={() => { const id = group.trim(); change({ groups: [...draft.groups.filter((g) => g.group !== id), { group: id, theme: mine }] }); setGroup(""); }}
            >Give it my theme</Btn>
          </div>
        </Group>
      </div>
      <div className="pk-publish">
        <Btn kind="main" disabled={state === "busy"} onClick={publish}>{state === "busy" ? "Saving..." : "Publish to everyone"}</Btn>
        <span role="status">
          {state === "done" && "Published. Players who are online see it now."}
          {state === "fail" && "The server said no. Check that you still have admin rights, then try again."}
        </span>
      </div>
    </div>
  );
};
