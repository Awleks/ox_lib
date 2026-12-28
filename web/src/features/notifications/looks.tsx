import React from "react";
import { IconProp } from "@fortawesome/fontawesome-svg-core";
import { Hex, Ico, Meter, Panel, Ring } from "../../skin/kit";
import { IconAnimation } from "../../components/LibIcon";

export interface NotifyLookProps {
  n: number;
  title?: React.ReactNode;
  description?: React.ReactNode;
  icon?: IconProp;
  iconColor?: string;
  iconAnimation?: IconAnimation;
  alignTop?: boolean;
  /** Milliseconds, or 0 to hide the timer. */
  run: number;
  count?: number;
  age?: string;
  buttons?: { label: string; key?: string; onClick?: () => void }[];
}

export const NOTIFY_NAMES = [
  "Line on the edge", "Hexagon timer", "Side bar runs down", "Pill", "Cut corners",
  "No box, big title", "Corner marks", "Hexagon and box apart", "Dot timer",
  "Count and time", "With answers", "Border runs out",
];

const Seconds: React.FC<{ ms: number }> = ({ ms }) => {
  const [left, setLeft] = React.useState(Math.ceil(ms / 1000));
  React.useEffect(() => {
    const t = setInterval(() => setLeft((s) => (s > 1 ? s - 1 : s)), 1000);
    return () => clearInterval(t);
  }, []);
  return <span className="nt-sec">{left} s</span>;
};

/** One notification in one of its looks. The colours come from --c on a parent. */
const NotifyLook: React.FC<NotifyLookProps> = ({
  n, title, description, icon, iconColor, iconAnimation, alignTop, run, count = 1, age, buttons,
}) => {
  const ico = <Ico icon={icon} color={iconColor} animation={iconAnimation} />;
  const text = (
    <div className="nt-x up">
      {title && <div className="nt-t">{title}</div>}
      {description && <div className={`nt-d description ${title ? "" : "nt-only"}`}>{description}</div>}
    </div>
  );
  const badge = count > 1 && n !== 14 && <span className="nt-count">x{count}</span>;
  const line = run > 0 && <Meter run={run} className="nt-line" />;
  const box = (inner: React.ReactNode, cls = "") => (
    <Panel className={`nt nt-${n} ${alignTop ? "nt-top" : ""} ${cls}`}>
      <div className="nt-in">{inner}</div>
      {badge}
    </Panel>
  );

  switch (n) {
    case 1:
      return box(<><span className="nt-dot">{ico}</span>{text}{line}</>);
    case 3:
      return box(<>{run > 0 && <span className="nt-side"><b style={{ ["--dur" as any]: `${run}ms` }} /></span>}<span className="nt-i">{ico}</span>{text}</>);
    case 4:
      return box(<><Ring size={36} w={6} run={run}><span className="nt-dot nt-dot-l">{ico}</span></Ring>{text}</>);
    case 7:
      return box(<>{line}<span className="nt-chip"><span>{ico}</span></span>{text}</>);
    case 8:
      return box(<>{text}{run > 0 && <span className="nt-side"><b style={{ ["--dur" as any]: `${run}ms` }} /></span>}</>);
    case 9:
      return box(<><span className="nt-i">{ico}</span>{text}{run > 0 && <Meter kind="ticks" n={15} run={run} className="nt-mini" />}</>, "marks");
    case 10:
      return (
        <div className="nt nt-10 nt-apart">
          <Hex size={52} bare w={3}>{ico}</Hex>
          <Panel><div className="nt-in">{text}{line}</div></Panel>
          {badge}
        </div>
      );
    case 12:
      return box(<><span className="nt-dot nt-soft">{ico}</span><div className="nt-col">{text}{run > 0 && <Meter kind="dots" n={24} run={run} />}</div></>);
    case 14:
      return box(<><span className="nt-i">{ico}</span>{text}<div className="nt-meta"><span>{age}</span>{count > 1 && <b>x{count}</b>}</div></>);
    case 15:
      return box(
        <>
          <Hex size={42}>{ico}</Hex>
          {text}
          {run > 0 && <Seconds ms={run} />}
          {buttons && (
            <div className="nt-btns">
              {buttons.map((b, i) => (
                <button key={i} type="button" className={`btn ${i ? "" : "btn-main"}`} onClick={b.onClick}>
                  <span>{b.key && <kbd>{b.key}</kbd>}{b.label}</span>
                </button>
              ))}
            </div>
          )}
          {line}
        </>,
      );
    case 16:
      return box(
        <>
          {run > 0 && (
            <svg className="nt-round" aria-hidden>
              <rect x="1" y="1" rx="9" pathLength={100} className="run-down" style={{ ["--dur" as any]: `${run}ms` }} />
            </svg>
          )}
          <span className="nt-i">{ico}</span>
          {text}
        </>,
      );
    default:
      return box(<><Hex size={42} run={run || undefined}>{ico}</Hex>{text}</>);
  }
};

export default NotifyLook;
