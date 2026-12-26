import type { ReactNode } from "react";

type Level = "h1" | "h2" | "h3";
type Size = "xl" | "lg" | "md";

const sizeClasses: Record<Size, string> = {
  xl: "text-[3rem] sm:text-7xl",
  lg: "text-[2.5rem] sm:text-6xl",
  md: "text-3xl sm:text-4xl",
};

interface DisplayHeadingProps {
  as?: Level;
  size?: Size;
  /** First line, in the surrounding text colour. */
  children: ReactNode;
  /** Optional second line: lemon on dark backgrounds, black on light ones. Never lemon on white. */
  second?: ReactNode;
  onDark?: boolean;
  className?: string;
  id?: string;
}

// Serif heading of the pages not yet rebuilt. New code uses SplitHeading. The lemon second line
// is for black backgrounds only.
export function DisplayHeading({
  as: Tag = "h2",
  size = "lg",
  children,
  second,
  onDark = false,
  className = "",
  id,
}: DisplayHeadingProps) {
  return (
    <Tag id={id} className={`display text-balance ${sizeClasses[size]} ${className}`}>
      {children}
      {second && <span className={`block ${onDark ? "text-accent" : "text-text"}`}>{second}</span>}
    </Tag>
  );
}
