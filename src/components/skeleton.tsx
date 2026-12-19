import type { CSSProperties } from "react";
import type { Children, Prettify } from "@/types";
import { skeleton } from "./skeleton.css";

type SkeletonStyle = CSSProperties & {
  "--skeleton-color"?: string;
  "--skeleton-highlight"?: string;
};

type SkeletonProps = Prettify<
  Partial<Children> & {
    className?: string;
    color?: string;
    highlightColor?: string;
    inlineSize?: `${number}ch`;
  }
>;

const skeletonStyle = (
  color?: string,
  highlightColor?: string,
): SkeletonStyle => {
  const style: SkeletonStyle = {};
  if (color) {
    style["--skeleton-color"] = color;
  }
  if (highlightColor) {
    style["--skeleton-highlight"] = highlightColor;
  }
  return style;
};

const Skeleton = ({
  children,
  className = "",
  color,
  highlightColor,
  inlineSize,
}: SkeletonProps) => (
  <div
    aria-hidden="true"
    className={`${skeleton} ${className}`}
    style={{ ...skeletonStyle(color, highlightColor), inlineSize }}
  >
    {children}
  </div>
);

export { Skeleton };
