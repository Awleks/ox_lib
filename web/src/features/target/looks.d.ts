export interface TargetRow {
  label: string;
  icon?: string;
  iconColor?: string;
  hold?: number;
}
export const LISTS: Record<number, { name: string; accent: string; font: string; radius: number }>;
export const EYES: Record<number, string>;
export const POINTERS: Record<number, string>;
export function tokens(own: { accent: string; font: string; radius?: number; skewX?: number }): Record<string, string>;
export function fontScale(font: string): number;
export function makeList(o: {
  look: number; rows: TargetRow[]; picked?: number; keys?: boolean; holdText?: string; icon: (row: TargetRow) => Node;
}): HTMLElement;
export function rowsOf(list: HTMLElement): HTMLElement[];
export function holdRow(el: HTMLElement, ms: number, done?: number): void;
export function makeEye(n: number): HTMLElement;
export function pointerSvg(n: number, accent: string, size?: number): string;
