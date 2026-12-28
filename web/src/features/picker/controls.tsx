import React, { useId } from "react";
import { ColorInput } from "@mantine/core";
import { Toggle } from "../../skin/kit";
import LibIcon from "../../components/LibIcon";

export const Group: React.FC<{ title: string; note?: string; locked?: boolean; children: React.ReactNode }> = ({ title, note, locked, children }) => (
  <fieldset className="pk-group" disabled={locked}>
    <legend>{title}{locked && <em><LibIcon icon="lock" /> Set by the server</em>}</legend>
    {note && <p>{note}</p>}
    {children}
  </fieldset>
);

export const Slider: React.FC<{
  label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void;
}> = ({ label, value, min, max, step = 1, unit = "", onChange }) => (
  <label className="pk-slide">
    <span>{label}</span>
    <input
      type="range" min={min} max={max} step={step} value={value}
      style={{ ["--p" as any]: `${((value - min) / (max - min)) * 100}%` }}
      onChange={(e) => onChange(+e.target.value)}
    />
    <output>{value}{unit}</output>
  </label>
);

export const Choice = <T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void;
}) => {
  const id = useId();
  return (
    <div className="pk-line">
      <span id={id}>{label}</span>
      <div className="pk-seg" role="group" aria-labelledby={id}>
        {options.map(([v, name]) => (
          <button key={v} type="button" aria-pressed={v === value} className={v === value ? "on" : ""} onClick={() => onChange(v)}>{name}</button>
        ))}
      </div>
    </div>
  );
};

export const Switch: React.FC<{ label: string; note?: string; on: boolean; onChange: (v: boolean) => void }> = ({ label, note, on, onChange }) => (
  <button type="button" role="switch" aria-checked={on} className="pk-switch" onClick={() => onChange(!on)}>
    <span>{label}{note && <small>{note}</small>}</span>
    <Toggle on={on} />
  </button>
);

export const Colour: React.FC<{ label: string; value: string; presets?: string[]; disabled?: boolean; onChange: (v: string) => void }> = ({
  label, value, presets, disabled, onChange,
}) => (
  <div className="pk-line fields">
    <span>{label}</span>
    {presets?.map((c) => (
      <button
        key={c} type="button" className={`pk-dot ${c === value ? "on" : ""}`} aria-label={`${label} ${c}`}
        aria-pressed={c === value} style={{ background: c }} onClick={() => onChange(c)}
      />
    ))}
    <ColorInput
      aria-label={label} value={value} format="hex" size="xs" withinPortal dropdownZIndex={500} disabled={disabled} withEyeDropper={false} sx={{ width: 112 }}
      onChange={(v) => /^#[0-9a-f]{6}$/i.test(v) && onChange(v.toUpperCase())}
    />
  </div>
);
