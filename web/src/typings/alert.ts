import { IconProp } from "@fortawesome/fontawesome-svg-core";

export interface AlertProps {
  header: string;
  content: string;
  icon?: IconProp;
  centered?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  overflow?: boolean;
  cancel?: boolean;
  labels?: {
    cancel?: string;
    confirm?: string;
  };
}
