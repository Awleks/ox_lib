import React from "react";
import ReactMarkdown from "react-markdown";
import MarkdownComponents from "../../config/MarkdownComponents";
import { IconProp } from "@fortawesome/fontawesome-svg-core";
import { Btn, Hex, Ico, Panel } from "../../skin/kit";

export const ALERT_NAMES = ["No box, centred", "Hexagon on the edge"];

export interface AlertLookProps {
  n: number;
  title: string;
  children: React.ReactNode;
  icon?: IconProp;
  confirm: string;
  /** Left out when the dialog can only be confirmed. */
  cancel?: string;
  onAnswer: (answer: "confirm" | "cancel") => void;
}

/** Splits a plain title in two, so its second half can take the accent colour. */
const TwoTone: React.FC<{ children: string }> = ({ children }) => {
  const words = children.trim().split(/\s+/);
  if (words.length < 2 || /[*_`#[\]<>]/.test(children)) return <ReactMarkdown components={MarkdownComponents}>{children}</ReactMarkdown>;
  const half = Math.ceil(words.length / 2);
  return <>{words.slice(0, half).join(" ")} <em>{words.slice(half).join(" ")}</em></>;
};

/** An alert dialog in one of the 2 looks. */
const AlertLook: React.FC<AlertLookProps> = ({ n, title, children, icon, confirm, cancel, onAnswer }) => {
  const ico = <Ico icon={icon ?? (cancel ? "question" : "info")} />;
  const head = <div className="al-t up">{n === 1 ? <TwoTone>{title}</TwoTone> : <ReactMarkdown components={MarkdownComponents}>{title}</ReactMarkdown>}</div>;
  const body = <div className="al-c up">{children}</div>;
  const yes = <Btn kind="main" data-autofocus onClick={() => onAnswer("confirm")}>{confirm}</Btn>;
  const no = cancel && <Btn onClick={() => onAnswer("cancel")}>{cancel}</Btn>;
  if (n === 1)
    return (
      <Panel bare className="al al-1">
        <div className="al-mid"><Hex size={66} solid>{ico}</Hex>{head}{body}<div className="al-b">{yes}{no}</div></div>
      </Panel>
    );
  return (
    <Panel className="al al-2">
      <Hex size={76} bare w={4} className="al-top"><Hex size={54}>{ico}</Hex></Hex>
      <div className="al-in al-mid">{head}{body}<div className="al-b">{no}{yes}</div></div>
    </Panel>
  );
};

export default AlertLook;
