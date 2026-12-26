// First-touch campaign attribution for the lead form. Someone lands on a page with
// ?utm_source=…, reads two more pages and submits the form: the lead still records the source.
// Only the campaign parameters are kept, in sessionStorage (this tab only, gone when it closes).
// Never personal data, never written back into a URL.

const KEY = "limoni.utm";
// utm_content is the ad name. fbclid is the click id Meta adds to every ad link.
const PARAMS = ["utm_source", "utm_campaign", "utm_content", "fbclid"] as const;
type Attribution = Partial<Record<(typeof PARAMS)[number], string>>;

/** Campaign tags only: letters, digits, "-", "_", "." (max 60). Anything else (spaces, "@",
 *  "+", digits-only phone-like strings) is dropped, so personal data can't ride along.
 *  Click ids are longer (max 255) and never contain ".". The API applies the same rule. */
export function cleanAdValue(param: (typeof PARAMS)[number], value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const v = value.trim();
  const allowed = param === "fbclid" ? /^[A-Za-z0-9_-]{1,255}$/ : /^[A-Za-z0-9._-]{1,60}$/;
  return allowed.test(v) && !/^\d{6,}$/.test(v) ? v : undefined;
}

function cleanAll(get: (param: (typeof PARAMS)[number]) => unknown): Attribution {
  const kept: Attribution = {};
  for (const p of PARAMS) {
    const v = cleanAdValue(p, get(p));
    if (v) kept[p] = v;
  }
  return kept;
}

const hasCampaign = (a: Attribution) => Object.keys(a).some((p) => p !== "fbclid");

/** What this tab kept, cleaned again. Throws when storage is blocked. */
function readStored(): Attribution {
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Attribution;
    return cleanAll((p) => parsed[p]);
  } catch {
    return {};
  }
}

/** Reads the current URL; keeps the first values seen in this tab. */
export function captureAttribution(search: string = typeof window === "undefined" ? "" : window.location.search) {
  const params = new URLSearchParams(search);
  const fromUrl = cleanAll((p) => params.get(p));
  try {
    const stored = readStored();
    // Meta adds a click id to ordinary links too, so one without a campaign gives way to a real tag.
    const replaceable = !Object.keys(stored).length || (!hasCampaign(stored) && hasCampaign(fromUrl));
    if (replaceable && Object.keys(fromUrl).length) sessionStorage.setItem(KEY, JSON.stringify(fromUrl));
  } catch {
    // Storage blocked (private mode, in-app browsers): the URL values below still work.
  }
  return fromUrl;
}

export function currentAttribution(search?: string): Attribution {
  const fromUrl = captureAttribution(search);
  try {
    const stored = readStored();
    return Object.keys(stored).length ? stored : fromUrl;
  } catch {
    return fromUrl;
  }
}
