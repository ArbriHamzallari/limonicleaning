interface SplitHeadingProps {
  as: "h1" | "h2";
  /** First half, weight 300. */
  light: string;
  /** Second half, weight 500. */
  bold: string;
  /** Puts the two halves on separate lines. */
  stacked?: boolean;
  className?: string;
}

/**
 * Two-weight Newsreader heading. The space between the halves is always in the markup, also when
 * they are stacked, so screen readers and search engines get one sentence.
 */
export function SplitHeading({ as: Tag, light, bold, stacked = false, className = "" }: SplitHeadingProps) {
  return (
    <Tag className={`font-serif font-light text-balance ${Tag === "h1" ? "text-h1" : "text-h2"} ${className}`}>
      {light}{" "}
      {stacked && <br />}
      <span className="font-medium">{bold}</span>
    </Tag>
  );
}
