import React from "react";
import {
  CIRCLES, FontId, MENU_PARTS, MenuPart, OptionPart, OPTIONS, STYLE_INFO, STYLES, ThemeConfig, statusColor,
} from "../../skin/config";
import { MenuPreview, tone, vars } from "../../skin/kit";
import { Skin, useSkin } from "../../skin/SkinProvider";
import NotifyLook, { NOTIFY_NAMES } from "../notifications/looks";
import PromptLook, { PROMPT_NAMES } from "../textui/looks";
import ProgressLook, { PROGRESS_NAMES } from "../progress/looks";
import SkillGame, { SKILL_NAMES } from "../skillcheck/games";
import RadialLook, { pageSize, RADIAL_NAMES } from "../menu/radial/looks";
import AlertLook, { ALERT_NAMES } from "../dialog/alertLooks";
import type { RadialMenuItem } from "../../typings";

export type { FontId };
export type PartKey = MenuPart | OptionPart | "circle";

export const OPTION_INFO: Record<OptionPart, { letter: string; title: string; names: string[] }> = {
  notify: { letter: "N", title: "Notifications", names: NOTIFY_NAMES },
  prompt: { letter: "T", title: "Text prompts", names: PROMPT_NAMES },
  progress: { letter: "P", title: "Progress", names: PROGRESS_NAMES },
  skill: { letter: "S", title: "Skill checks", names: SKILL_NAMES },
  radial: { letter: "R", title: "Radial menus", names: RADIAL_NAMES },
  alert: { letter: "A", title: "Alert dialogs", names: ALERT_NAMES },
};

/** Names stand in the same order as the numbers in OPTIONS. */
export const optionName = (part: OptionPart, n: number) => OPTION_INFO[part].names[OPTIONS[part].indexOf(n)];

export const PART_TITLES: Record<PartKey, string> = {
  panel: "Menu box", header: "Menu title", icon: "Icons", row: "Rows", bar: "Bars in menus",
  notify: "Notifications", prompt: "Text prompts", progress: "Progress bar", circle: "Progress circle",
  skill: "Skill check", radial: "Radial menu", alert: "Alert dialog",
};
export const PART_KEYS = [...MENU_PARTS, "notify", "prompt", "progress", "circle", "skill", "radial", "alert"] as PartKey[];

/** Every value a part can have, in order. */
export const valuesOf = (part: PartKey): (string | number)[] =>
  part === "circle" ? CIRCLES
  : part in OPTIONS ? OPTIONS[part as OptionPart]
  : [...STYLES];

export const valueName = (part: PartKey, value: string | number) =>
  typeof value === "string" ? STYLE_INFO[value as keyof typeof STYLE_INFO].name
  : optionName(part === "circle" ? "progress" : (part as OptionPart), value as number);

export const RADIAL_ITEMS: RadialMenuItem[] = [
  { icon: "car", label: "Vehicle", menu: "vehicle" },
  { icon: "shirt", label: "Clothing" },
  { icon: "id-card", label: "Show ID" },
  { icon: "hand", label: "Greet" },
  { icon: "phone", label: "Phone" },
  { icon: "person-running", label: "Emotes" },
];
export const RADIAL_SUB: RadialMenuItem[] = [
  { icon: "lock", label: "Lock" },
  { icon: "key", label: "Engine" },
  { icon: "door-open", label: "Doors" },
];

export const PROMPT_TEXT: Record<number, string> = {
  5: "[E] Break the lock",
  6: "[E] Hold to search",
  9: "[E] Open door  \n[G] Lock it  \n[H] Knock",
  11: "[E] Front door (Locked)",
};

const NOTIFY = [
  { type: "success", icon: "check", title: "Success", text: "Your profile was saved" },
  { type: "error", icon: "xmark", title: "Error", text: "Could not save your changes" },
] as const;

const noop = () => {};

/** One option, moving by itself, with nothing to press. */
export const OptionSample: React.FC<{ part: OptionPart | "circle"; n: number; two?: boolean }> = ({ part, n, two }) => {
  const { cfg } = useSkin();
  const loop = vars({ "--it": "infinite" });
  if (part === "notify")
    return (
      <div style={loop}>
        {NOTIFY.slice(0, n === 15 || !two ? 1 : 2).map((x, i) =>
          n === 15 ? (
            <NotifyLook
              key={i} n={15} icon="phone" title="Incoming call" description="Los Santos Customs" run={9000}
              buttons={[{ key: "Y", label: "Answer" }, { key: "N", label: "Decline" }]}
            />
          ) : (
            <div key={i} style={{ ...tone(statusColor(cfg, x.type), cfg), marginTop: i * 12 }}>
              <NotifyLook n={n} icon={x.icon} title={x.title} description={x.text} run={6000 + i * 1500} count={n === 14 ? 3 - i : 1} age={i ? "5 sec ago" : "Just now"} />
            </div>
          ),
        )}
      </div>
    );
  if (part === "prompt")
    return (
      <div style={loop}>
        <PromptLook n={n} text={PROMPT_TEXT[n] ?? "[E] Open door"} icon={n === 15 ? "door-open" : undefined} run={[5, 6, 16].includes(n) ? 2600 : undefined} />
      </div>
    );
  if (part === "progress" || part === "circle")
    return (
      <div style={loop}>
        <ProgressLook n={n} label="Repairing engine" run={6000} loop hint={[1, 9, 10].includes(n) ? "X to cancel" : undefined} />
      </div>
    );
  if (part === "skill") return <SkillGame n={n} size={50} speed={0.7} keyName="e" onDone={noop} demo />;
  if (part === "radial")
    return (
      <RadialLook
        n={n}
        items={n === 8 ? RADIAL_SUB : RADIAL_ITEMS.slice(0, pageSize(n))}
        parent={n === 8 ? { items: RADIAL_ITEMS.slice(0, 4), index: 0 } : undefined}
        onPick={noop}
        onMiddle={noop}
        closeLabel="Close"
      />
    );
  return (
    <div style={{ width: 440 }}>
      <AlertLook n={n} title="Sell this vehicle?" icon="dollar-sign" confirm="Sell" cancel="Keep it" onAnswer={noop}>
        You get $42,500 for your Sultan RS.
      </AlertLook>
    </div>
  );
};

/** Natural size of each part, so cards can shrink it to fit. */
export const SAMPLE_SIZE: Record<OptionPart | "circle", [number, number]> = {
  notify: [360, 150], prompt: [330, 120], progress: [390, 120], circle: [390, 120], skill: [350, 250], radial: [420, 420], alert: [480, 290],
};

/** Shrinks its child to fit the box it is in. */
export const Fit: React.FC<{ w: number; h: number; max?: number; children: React.ReactNode }> = ({ w, h, max = 1, children }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(0);
  React.useLayoutEffect(() => {
    const el = ref.current!;
    const size = () => setScale(Math.min(max, el.clientWidth / w, el.clientHeight / h));
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w, h, max]);
  return (
    <div ref={ref} className="fit">
      <div style={{ transform: `scale(${scale})` }}>{children}</div>
    </div>
  );
};

/** Menu, message, bar and prompt together, for judging a whole theme. With `only` it shows that one part. */
export const Scene: React.FC<{ cfg: ThemeConfig; className?: string; only?: PartKey }> = ({ cfg, className, only }) => (
  <Skin cfg={cfg} className={`scene ${className ?? ""}`}>
    {only === "circle" || only === "skill" || only === "radial" || only === "alert" ? (
      <Fit w={SAMPLE_SIZE[only][0]} h={SAMPLE_SIZE[only][1]} max={1.25}>
        <OptionSample key={cfg.parts[only]} part={only} n={cfg.parts[only]} />
      </Fit>
    ) : (
      <Fit w={430} h={600} max={1.25}>
        <div className="scene-in">
          <MenuPreview rows={4} />
          <OptionSample part="notify" n={cfg.parts.notify} />
          <OptionSample part="progress" n={cfg.parts.progress} />
          <OptionSample part="prompt" n={cfg.parts.prompt} />
        </div>
      </Fit>
    )}
  </Skin>
);

export const MenuCard: React.FC<{ cfg: ThemeConfig }> = ({ cfg }) => (
  <Skin cfg={cfg} className="scene scene-card">
    <Fit w={400} h={266}>
      <MenuPreview />
    </Fit>
  </Skin>
);
