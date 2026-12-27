import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "onLemon" | "outline" | "whatsapp" | "link";
type Size = "md" | "lg" | "xl";

// --control and --control-inverse (app/globals.css) are black and white on a white section and
// swap on a black one, so no variant needs to know where it sits. Yellow always carries black text.
const outlined =
  "border-2 border-(--control) text-(--control) hover:bg-(--control) hover:text-(--control-inverse)";

const variantClasses: Record<Variant, string> = {
  primary: "bg-(--control) text-(--control-inverse) hover:bg-lemon hover:text-ink",
  secondary: "bg-lemon text-ink hover:bg-(--control) hover:text-(--control-inverse)",
  // The main button inside a yellow section.
  onLemon: "bg-ink text-paper hover:bg-paper hover:text-ink",
  outline: outlined,
  whatsapp: outlined,
  link: "text-(--control) underline decoration-lemon decoration-[3px] underline-offset-8 hover:decoration-(--control)",
};

const sizeClasses: Record<Size, string> = {
  md: "min-h-12 px-6 text-base",
  lg: "min-h-14 px-7 text-lg sm:min-h-16",
  // The homepage's main button: its long label wraps to two even lines on a phone.
  xl: "min-h-16 px-8 py-3 text-xl leading-tight text-balance",
};

const baseClasses =
  "inline-flex items-center justify-center gap-2 text-center font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
}

type ButtonAsLink = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

type ButtonAsButton = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

export type ButtonProps = ButtonAsLink | ButtonAsButton;

export function buttonClasses({ variant = "primary", size = "md", className = "" }: CommonProps = {}) {
  // Text links keep the 48px tap height but no horizontal padding.
  const sizing = variant === "link" ? `min-h-12 ${size === "md" ? "text-base" : "text-lg"}` : sizeClasses[size];
  return `${baseClasses} ${sizing} ${variantClasses[variant]} ${className}`;
}

export function Button({ variant = "primary", size = "md", className = "", ...props }: ButtonProps) {
  const classes = buttonClasses({ variant, size, className });

  if ("href" in props && props.href) {
    const { href, ...rest } = props;
    // tel:, https://wa.me and other external targets are plain anchors; internal routes use Link.
    if (!href.startsWith("/") && !href.startsWith("#")) {
      const external = href.startsWith("http");
      return (
        <a
          href={href}
          className={classes}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          {...rest}
        />
      );
    }
    return <Link href={href} className={classes} {...rest} />;
  }

  return <button className={classes} {...(props as ButtonAsButton)} />;
}
