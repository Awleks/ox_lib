import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { IconProp } from "@fortawesome/fontawesome-svg-core";
import MarkdownComponents from "../../config/MarkdownComponents";
import { IconAnimation } from "../../components/LibIcon";
import { Hex, Ico, Meter, Panel, Ring } from "../../skin/kit";

export const PROMPT_NAMES = [
  "Hexagon, no box", "Solid hexagon in a box", "Key block joined on", "Pill", "Hold ring", "Box fills while you hold",
  "Slanted", "Corner marks", "Several choices", "Key on top", "With a status", "Key in the border",
  "Points at the object", "Huge letter", "Icon first, key last", "Line under it",
];

export interface PromptLine {
  key?: string;
  text: string;
  status?: string;
}

const KEY = /\[\s*([A-Z0-9]|F\d{1,2}|ENTER|SPACE|SPACEBAR|L?SHIFT|L?CTRL|L?ALT|TAB|BACKSPACE|ESC|LMB|RMB|MMB)\s*\](?!\()/i;

/** Finds the key in "Open shop \n Interact with [E]". A short last line that only names the key goes away. */
const findKey = (line: PromptLine): PromptLine => {
  const m = line.text.match(KEY);
  if (!m) return line;
  const rows = line.text.trimEnd().split("\n");
  const last = rows[rows.length - 1];
  const words = last.replace(KEY, "").replace(/[*_~`]/g, "").trim().split(/\s+/);
  if (KEY.test(last) && rows.slice(0, -1).join("").trim() && words.length <= 2) rows.pop();
  return { ...line, key: m[1].toUpperCase(), text: rows.join("\n").trimEnd() };
};

/** Reads "[E] - Open door (Locked)" into its key, text and status. Lines without a key join the line above. */
export const readPrompt = (text: string): PromptLine[] => {
  const out: PromptLine[] = [];
  for (const raw of text.split("\n")) {
    const m = raw.match(/^\s*\*{0,2}\[\s*([^\]\s][^\]]{0,11})\]\*{0,2}(?!\()\s*[-–:]?\s*(.*)$/);
    if (m) {
      const st = m[2].match(/^(.*\S)\s*\(([^()]{1,16})\)\s*$/);
      out.push({ key: m[1].trim(), text: st ? st[1] : m[2].trimEnd(), status: st?.[2] });
    } else if (out.length) out[out.length - 1].text += "\n" + raw;
    else out.push({ text: raw });
  }
  // A leading title without a key belongs to the whole prompt, so keep it on its own only when it has text.
  const lines = out.filter((l) => l.key || l.text.trim());
  return lines.length === 1 && !lines[0].key ? [findKey(lines[0])] : lines;
};

const Md: React.FC<{ children: string }> = ({ children }) => (
  <ReactMarkdown components={MarkdownComponents} remarkPlugins={[remarkGfm]}>
    {children}
  </ReactMarkdown>
);

export interface PromptLookProps {
  n: number;
  text: string;
  icon?: IconProp;
  iconColor?: string;
  iconAnimation?: IconAnimation;
  alignTop?: boolean;
  /** How far a hold is, 0 to 100. */
  progress?: number;
  /** The line to the object is drawn somewhere else, or there is nothing to point at. */
  noLine?: boolean;
  /** Plays the hold on repeat, for previews. */
  run?: number;
}

const One: React.FC<Omit<PromptLookProps, "text"> & { line: PromptLine; many: boolean }> = ({
  n, line, icon, iconColor, iconAnimation, alignTop, progress, run, many, noLine,
}) => {
  const ico = icon && <Ico icon={icon} color={iconColor} animation={iconAnimation} />;
  const key = line.key ?? ico;
  const long = (line.key?.length ?? 0) > 1 ? "tp-long" : "";
  const words = (
    <div className="tp-x up">
      <Md>{line.text}</Md>
    </div>
  );
  const status = line.status && <span className="tp-st">{line.status}</span>;
  const box = (inner: React.ReactNode, cls = "", bare = false) => (
    <Panel bare={bare} className={`tp tp-${n} ${long} ${alignTop ? "tp-top" : ""} ${cls}`}>
      <div className="tp-in">{inner}</div>
    </Panel>
  );
  const small = key && <span className="tp-k">{key}</span>;
  const extra = line.key && ico && <span className="tp-i">{ico}</span>;

  switch (n) {
    case 1:
      return box(<>{key && <Hex size={52} bare w={4}>{key}</Hex>}{extra}{words}{status}</>, "tp-fade");
    case 3:
      return box(<>{key && <span className="tp-block">{key}</span>}{extra}{words}{status}</>);
    case 4:
      return box(<>{key && <span className="tp-k tp-round">{key}</span>}{extra}{words}{status}</>);
    case 5:
      return box(<>{key && <Ring size={52} w={8} run={run} up value={progress ?? 100}>{key}</Ring>}{extra}{words}{status}</>, "tp-fade");
    case 6:
      return box(
        <>
          {(run || progress !== undefined) && (
            <span className="box-fill"><b style={run ? { ["--dur" as any]: `${run}ms` } : { animation: "none", transform: `translateX(${progress! - 100}%)` }} /></span>
          )}
          {small}{extra}{words}{status}
        </>,
      );
    case 7:
      return box(<>{key && <span className="tp-block"><span>{key}</span></span>}{extra}{words}{status}</>);
    case 8:
      return box(<>{key && <span className="tp-plain">{key}</span>}{extra}{words}{status}</>, "marks");
    case 10:
      return (
        <div className="tp tp-10">
          {key && <Hex size={42} solid>{key}</Hex>}
          <Panel><div className="tp-in">{extra}{words}{status}</div></Panel>
        </div>
      );
    case 11:
      return box(<>{key && <Hex size={40} w={5}>{key}</Hex>}{extra}{words}{status ?? null}</>);
    case 13:
      return (
        <div className="tp tp-13">
          {!noLine && <svg className="tp-line" viewBox="0 0 74 56" width="74" height="56" aria-hidden>
            <path d="M16 42 42 12H74" />
            <circle cx="12" cy="46" r="9" />
            <circle cx="12" cy="46" r="4" className="tp-pt" />
          </svg>}
          <Panel><div className="tp-in">{small}{extra}{words}{status}</div></Panel>
        </div>
      );
    case 14:
      return box(<>{key && <span className="tp-huge">{key}</span>}{extra}{words}{status}</>, "tp-fade");
    case 15:
      return box(<><span className="tp-k tp-soft">{ico || <Ico icon="hand-pointer" />}</span>{words}{status}{line.key && <kbd className="key">{line.key}</kbd>}</>);
    case 16:
      return box(<>{key && <span className="tp-plain">{key}</span>}{extra}{words}{status}<Meter value={progress ?? (many ? 100 : 30)} run={run} up /></>, "tp-fade");
    case 12:
      return box(<>{small}{extra}{words}{status}</>);
    default:
      return box(<>{key && <Hex size={36} solid>{key}</Hex>}{extra}{words}{status}</>);
  }
};

/** A text prompt in one of the 16 looks. Several keys in one prompt stack up. */
const PromptLook: React.FC<PromptLookProps> = ({ text, ...rest }) => {
  const lines = React.useMemo(() => readPrompt(text), [text]);
  if (rest.n === 9)
    return (
      <div className="tp-list">
        {lines.map((l, i) => (
          <Panel key={i} className={`tp tp-9 ${i ? "" : "on"}`}>
            <div className="tp-in">
              {(l.key || (!i && rest.icon)) && <span className="tp-plain">{l.key ?? <Ico icon={rest.icon} color={rest.iconColor} />}</span>}
              <div className="tp-x up"><Md>{l.text}</Md></div>
              {l.status && <span className="tp-st">{l.status}</span>}
            </div>
          </Panel>
        ))}
      </div>
    );
  return (
    <div className="tp-stack">
      {lines.map((l, i) => (
        <One key={i} line={l} many={lines.length > 1} {...rest} icon={i && l.key ? undefined : rest.icon} />
      ))}
    </div>
  );
};

export default PromptLook;
