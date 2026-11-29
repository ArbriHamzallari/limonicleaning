// The only icons on the site. One check mark everywhere (never a ✓ character), the WhatsApp
// and phone glyphs used by the lead buttons, the lemon-leaf mark of the section chips
// (Eyebrow) and the stroke icons of IconTile. No arrows: links read as buttons or whole cards.

interface IconProps {
  className?: string;
}

export function CheckIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 10.5 3.5 3.5 7.5-8" />
    </svg>
  );
}

/** For "Çfarë nuk përfshihet" lists: a check mark there would read as "included". */
export function MinusIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden>
      <path strokeLinecap="round" d="M5 10h10" />
    </svg>
  );
}

export function WhatsAppIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.29-1.39a9.9 9.9 0 0 0 4.7 1.2h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm5.8 14.19c-.24.68-1.4 1.3-1.93 1.37-.49.07-1.11.1-1.79-.11-.41-.13-.94-.3-1.62-.6-2.85-1.23-4.7-4.1-4.85-4.29-.14-.19-1.16-1.54-1.16-2.94s.73-2.09.99-2.37c.24-.27.53-.34.71-.34.18 0 .35 0 .5.01.16.01.38-.06.6.46.24.55.79 1.9.86 2.03.07.14.11.3.02.48-.09.19-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.28-.12.56.16.27.71 1.17 1.53 1.89 1.05.94 1.94 1.23 2.21 1.37.27.14.43.12.59-.05.16-.16.68-.79.86-1.06.18-.27.36-.22.6-.13.25.09 1.58.75 1.85.88.27.14.45.2.51.32.07.11.07.65-.17 1.33Z" />
    </svg>
  );
}

export function PhoneIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 6.75c0 8.28 6.72 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.37c0-.52-.35-.97-.85-1.09l-4.42-1.1c-.44-.11-.9.05-1.17.41l-.97 1.29a1.13 1.13 0 0 1-1.21.38 12.04 12.04 0 0 1-7.14-7.14 1.13 1.13 0 0 1 .38-1.21l1.29-.97c.36-.27.52-.73.41-1.17l-1.1-4.42a1.13 1.13 0 0 0-1.09-.85H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z"
      />
    </svg>
  );
}

export function CheckList({
  items,
  className = "",
  iconClassName = "text-primary",
}: {
  items: string[];
  className?: string;
  /** Use "text-accent" on dark sections. */
  iconClassName?: string;
}) {
  return (
    <ul className={`space-y-3 ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <CheckIcon className={`mt-1 h-5 w-5 shrink-0 ${iconClassName}`} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Small leaf of the lemon logo, for the section chips (Eyebrow). */
export function LeafIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="currentColor" aria-hidden>
      <path d="M17.5 2.5C10 2.5 4 6.5 4 12.6c0 1.2.3 2.3.8 3.2L3 17.6l1 1 1.9-1.9c.9.5 1.9.8 3.1.8 6.1 0 9.5-6.6 8.5-15Zm-3.8 4.2-6.4 6.4-1-1 6.4-6.4 1 1Z" />
    </svg>
  );
}

// Stroke icons for IconTile: 24px grid, 1.8 stroke, round caps (same family as PhoneIcon).
function Stroke({ className = "h-6 w-6", d }: IconProps & { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export const CalendarIcon = (p: IconProps) => <Stroke {...p} d="M7 3v3m10-3v3M4 9h16M5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5Zm2.5 8h2m4 0h2m-8 3.5h2" />;
export const ChatIcon = (p: IconProps) => <Stroke {...p} d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5v-9ZM8 9h8m-8 3.5h5" />;
export const DocumentIcon = (p: IconProps) => <Stroke {...p} d="M14 3H7.5A1.5 1.5 0 0 0 6 4.5v15A1.5 1.5 0 0 0 7.5 21h9a1.5 1.5 0 0 0 1.5-1.5V7l-4-4Zm0 0v4h4M9 12h6m-6 3.5h6" />;
export const GridIcon = (p: IconProps) => <Stroke {...p} d="M5.5 4h4A1.5 1.5 0 0 1 11 5.5v4A1.5 1.5 0 0 1 9.5 11h-4A1.5 1.5 0 0 1 4 9.5v-4A1.5 1.5 0 0 1 5.5 4Zm9 0h4A1.5 1.5 0 0 1 20 5.5v4a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 13 9.5v-4A1.5 1.5 0 0 1 14.5 4Zm-9 9h4a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 9.5 20h-4A1.5 1.5 0 0 1 4 18.5v-4A1.5 1.5 0 0 1 5.5 13Zm9 0h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5Z" />;
export const ClipboardIcon = (p: IconProps) => <Stroke {...p} d="M9 4.5H7.5A1.5 1.5 0 0 0 6 6v13.5A1.5 1.5 0 0 0 7.5 21h9a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H15M9 4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5 1.5 1.5 0 0 1 13.5 6h-3A1.5 1.5 0 0 1 9 4.5Zm0 9 2 2 4-4.5" />;
export const BucketIcon = (p: IconProps) => <Stroke {...p} d="M4.5 9h15l-1.6 10.2a1.5 1.5 0 0 1-1.5 1.3H7.6a1.5 1.5 0 0 1-1.5-1.3L4.5 9Zm2.5 0a5 5 0 0 1 10 0M9 13h6" />;
export const DropIcon = (p: IconProps) => <Stroke {...p} d="M12 3.5s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11Zm-2.5 11.5a2.5 2.5 0 0 0 2.5 2.5" />;
export const CameraIcon = (p: IconProps) => <Stroke {...p} d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.5-2h5.4l1.5 2h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Zm8 8a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />;
export const InfoIcon = (p: IconProps) => <Stroke {...p} d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-10v5.5M12 7.5h.01" />;
export const BuildingIcon = (p: IconProps) => <Stroke {...p} d="M4 21h16M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21M9.5 7h1m3 0h1m-5 3.5h1m3 0h1m-5 3.5h1m3 0h1M10 21v-3.5h4V21" />;
export const HomeIcon = (p: IconProps) => <Stroke {...p} d="M3.5 11 12 4l8.5 7M5.5 9.5v9A1.5 1.5 0 0 0 7 20h3.5v-5.5h3V20H17a1.5 1.5 0 0 0 1.5-1.5v-9" />;
export const SofaIcon = (p: IconProps) => <Stroke {...p} d="M5 10V7.5A2.5 2.5 0 0 1 7.5 5h9A2.5 2.5 0 0 1 19 7.5V10M3.5 12a1.5 1.5 0 0 1 3 0v2h11v-2a1.5 1.5 0 0 1 3 0v5a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 3.5 17v-5ZM6 18.5V20m12-1.5V20" />;
export const ShieldIcon = (p: IconProps) => <Stroke {...p} d="M12 3 5 5.5v6c0 4.3 3 7.7 7 9.5 4-1.8 7-5.2 7-9.5v-6L12 3Zm-3 9 2 2 4-4.5" />;
export const MapPinIcon = (p: IconProps) => <Stroke {...p} d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />;
export const UsersIcon = (p: IconProps) => <Stroke {...p} d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9c0-3.3 2.7-6 6-6s6 2.7 6 6m1-9a3 3 0 1 0 0-6m2 15c0-2.6-1.3-4.8-3.3-5.8" />;
export const WindowIcon = (p: IconProps) => <Stroke {...p} d="M5.5 3h13A1.5 1.5 0 0 1 20 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5v-15A1.5 1.5 0 0 1 5.5 3ZM12 3v18M4 12h16" />;
export const HammerIcon = (p: IconProps) => <Stroke {...p} d="m14 6.5 3.5 3.5M9.5 11 4 16.5a1.8 1.8 0 0 0 2.5 2.5L12 13.5m-2.5-2.5L12 8.5l1-2.5 3-2 4 4-2 3-2.5 1L13 13.5l-3.5-2.5Z" />;
export const BedIcon = (p: IconProps) => <Stroke {...p} d="M3 18.5V6m0 8h18v4.5M3 11.5h18v2.5M7 11.5V9.5A1.5 1.5 0 0 1 8.5 8h3A1.5 1.5 0 0 1 13 9.5v2" />;
export const KeyIcon = (p: IconProps) => <Stroke {...p} d="M14.5 3.5a6 6 0 1 1-4.3 10.2L4 20H3v-3l1.5-1.5H6V14h1.5l1.7-1.7A6 6 0 0 1 14.5 3.5Zm1.5 4.5h.01" />;
