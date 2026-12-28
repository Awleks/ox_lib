export interface CircleProgressbarProps {
  label?: string;
  duration: number;
  position?: "middle" | "bottom";
  /** The key that cancels it, when it can be cancelled. */
  cancelKey?: string;
  percent?: boolean;
}

export interface ProgressbarProps {
  cancelKey?: string;
  label: string;
  duration: number;
}
