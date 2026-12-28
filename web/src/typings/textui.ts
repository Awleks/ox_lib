import { IconProp } from "@fortawesome/fontawesome-svg-core";
import React from "react";
import { IconAnimation } from "../components/LibIcon";

export type TextUiPosition = "right-center" | "left-center" | "top-center" | "bottom-center";

export interface TextUiProps {
  text: string;
  position?: TextUiPosition;
  icon?: IconProp;
  iconColor?: string;
  iconAnimation?: IconAnimation;
  style?: React.CSSProperties;
  alignIcon?: "top" | "center";
  /** How far a hold is, 0 to 100. */
  progress?: number;
}
