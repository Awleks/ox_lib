import React from "react";
import { Hex, Ico, Meter, Panel, Ring } from "../../skin/kit";

export const PROGRESS_NAMES = [
  "Card with line on the edge", "Thin line, no box", "Blocks", "Slanted blocks", "Dots", "Whole box fills", "Tick marks",
  "Hexagon chain", "Ring beside text", "Hexagon outline", "Thick pill", "Huge number", "Steps", "Half circle",
  "Grows from the middle", "Skewed frame, straight bar",
];

/** Counts 0 to 100 over `ms`. With `loop` it starts again, for previews. */
export const usePercent = (ms: number, loop?: boolean) => {
  const [pct, setPct] = React.useState(0);
  React.useEffect(() => {
    const start = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const p = Math.max(0, (now - start) / ms);
      setPct(Math.floor(loop ? (p % 1) * 100 : Math.min(100, p * 100)));
      if (loop || p < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [ms, loop]);
  return pct;
};

export interface ProgressLookProps {
  n: number;
  label?: string;
  /** Total time in milliseconds. */
  run: number;
  loop?: boolean;
  hint?: React.ReactNode;
}

/** A progress bar in one of the 16 looks. */
const ProgressLook: React.FC<ProgressLookProps> = ({ n, label, run, loop, hint }) => {
  const pct = usePercent(run, loop);
  const num = <span className="pg-n">{pct}%</span>;
  const name = label && <span className="pg-l up">{label}</span>;
  const tip = hint && <span className="pg-h up">{hint}</span>;
  const top = <div className="pg-top">{name}{tip}{num}</div>;
  const box = (inner: React.ReactNode, cls = "") => (
    <Panel className={`pg pg-${n} ${cls}`}>
      <div className="pg-in">{inner}</div>
    </Panel>
  );
  const fill = <span className="box-fill"><b style={{ ["--dur" as any]: `${run}ms` }} /></span>;

  switch (n) {
    case 2:
      return box(<>{top}<Meter run={run} up /></>, "pg-fade");
    case 3:
      return box(<>{top}<Meter kind="blocks" n={20} run={run} up /></>);
    case 4:
      return box(<>{top}<Meter kind="slant" n={16} run={run} up /></>);
    case 5:
      return box(<>{top}<Meter kind="dots" n={26} run={run} up /></>);
    case 6:
      return box(<>{fill}<Ico icon="wrench" className="pg-i" />{name}{tip}{num}</>, "pg-row");
    case 7:
      return box(<>{top}<Meter kind="ticks" n={60} run={run} up /></>, "marks");
    case 8:
      return box(<>{top}<Meter kind="hexes" n={11} run={run} up /></>, "pg-fade");
    case 9:
      return box(<><Ring size={46} w={9} run={run} up><b>{pct}</b></Ring><div className="pg-col">{name}{tip}</div></>, "pg-row");
    case 10:
      return box(<><Hex size={66} bare w={7} run={run} up><b>{pct}%</b></Hex><div className="pg-col">{name}{tip}</div></>, "pg-row pg-fade");
    case 11:
      return box(
        <>
          <span className="pg-under">{name}{num}</span>
          <span className="pg-over fill-up" style={{ ["--dur" as any]: `${run}ms` }}>{name}{num}</span>
        </>,
      );
    case 12:
      return box(<>{num}<div className="pg-col">{name}{tip}<Meter run={run} up /></div></>, "pg-row pg-fade");
    case 13: {
      const step = Math.min(3, Math.floor(pct / 33.34));
      return box(
        <>
          <div className="pg-top">{name}<span className="pg-h">Step {Math.min(4, step + 1)} of 4</span></div>
          <div className="pg-steps">
            <Meter run={run} up />
            {[0, 1, 2, 3].map((i) => (
              <i key={i} className={i <= step ? "on" : ""}>
                {(i < step || pct >= 100) && <Ico icon="check" />}
              </i>
            ))}
          </div>
        </>,
      );
    }
    case 14:
      return box(<><Ring size={104} w={10} half run={run} up><b className="pg-half">{pct}%</b></Ring>{name}{tip}</>);
    case 15:
      return box(<><div className="pg-mid">{name}</div><Meter kind="middle" run={run} up /><i className="pg-gem" />{num}</>, "pg-fade");
    case 16:
      return box(<><span className="pg-slab" />{top}<Meter kind="line" run={run} up /></>);
    default:
      return box(<><span className="pg-dot"><Ico icon="hourglass-half" /></span><div className="pg-col">{name}{tip}</div>{num}<Meter run={run} up /></>, "pg-row");
  }
};

export default ProgressLook;
