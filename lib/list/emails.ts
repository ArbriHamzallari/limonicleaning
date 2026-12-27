// The five emails of the list, as one HTML and one plain-text version each (docs/email-list.md).
// Prices come from lib/quote.ts. One photo at most, no tracking pixel of our own. The pictures in
// public/images/email are cropped and small, because mail programs can neither crop nor resize them.
import { business, whatsappLink } from "../business";
import { DEEP_CLEAN_EXAMPLE_M2, DEEP_CLEAN_RATE_LEK, deepCleanExampleTotal } from "../quote";
import { siteUrl } from "../seo";
import { waMessageFor } from "../whatsapp-messages";

export const LIST_EMAIL_COUNT = 5;

type Content = {
  subject: string;
  /** First half light, second half medium, as SplitHeading does on the site. */
  heading: [string, string];
  photo?: { src: string; alt: string; height: number };
  paragraphs: string[];
  rows?: [string, string][];
  closing?: { heading: string; text: string };
  button: { label: string; href: string };
};

const offer = (n: number) => `${siteUrl}/oferta?utm_source=lista&utm_medium=email&utm_campaign=lista&utm_content=email-${n}`;
const offerLabel = "Merrni ofertë të personalizuar";

const emails: Content[] = [
  {
    subject: "Ja lista: vendet që harrohen",
    heading: ["Ja lista juaj:", "vendet që harrohen"],
    photo: { src: "/images/email/sifoni.jpg", alt: "Sifon dyshemeje para pastrimit", height: 280 },
    paragraphs: ["Ecni nëpër shtëpi me telefonin në dorë dhe shënoni vendet që nuk janë prekur prej kohësh."],
    rows: [
      ["Kuzhina", "brenda dollapëve, furra dhe frigoriferi nga brenda, prapa pajisjeve"],
      ["Banja", "sifoni i dyshemesë, fugat, gëlqerja te dushi dhe rubinetat"],
      ["Dhomat", "poshtë krevatit, prapa mobilieve, bazamentet, kornizat e dyerve"],
      ["Dritaret", "binarët, kornizat, grilat"],
      ["Pëlhurat", "divani, dysheku, karriget e tavolinës"],
    ],
    closing: {
      heading: "Gjetët më shumë se tri?",
      text: "Atëherë shtëpisë i duhet një pastrim me themel, jo vetëm pastrimi i javës. Na tregoni pronën dhe ju përgatisim ofertën, pa pagesë.",
    },
    button: { label: offerLabel, href: offer(1) },
  },
  {
    subject: "Ky ujë doli nga një larje",
    heading: ["Ky ujë doli", "nga një larje"],
    photo: { src: "/images/email/depozita.jpg", alt: "Uji i ndotur në depozitën e makinerisë pas një larjeje", height: 450 },
    paragraphs: [
      "Në foto është depozita e makinerisë sonë pas një larjeje. Uji hyri i pastër. Divanët dhe dyshekët mbajnë pluhur që nuk duket.",
      "Nëse doni ta shihni çfarë del nga i juaji, na tregoni sa copë keni dhe ju dërgojmë ofertën.",
    ],
    button: { label: offerLabel, href: offer(2) },
  },
  {
    subject: "Sa kushton një pastrim me themel?",
    heading: ["Sa kushton", "një pastrim me themel?"],
    paragraphs: [
      `Për apartamente, shtëpi dhe vila, pastrimi me themel nis nga ${DEEP_CLEAN_RATE_LEK} lekë të reja/m². Për ${DEEP_CLEAN_EXAMPLE_M2} m² janë ${deepCleanExampleTotal} lekë të reja.`,
      "Divanët, dyshekët dhe qilimat kanë çmimin e tyre. Totalin e merrni me shkrim para se të vendosni.",
    ],
    button: { label: "Llogaritni çmimin", href: offer(3) },
  },
  {
    subject: "Çfarë shkruhet në ofertën tuaj",
    heading: ["Çfarë shkruhet", "në ofertën tuaj"],
    paragraphs: [
      "Oferta ka tri pjesë: punët që përfshihen, punët që nuk përfshihen dhe totalin.",
      "Na duhen vetëm sipërfaqja, zona dhe një video e shkurtër. E përgatisim pa pagesë dhe nuk keni detyrim të rezervoni.",
    ],
    button: { label: offerLabel, href: offer(4) },
  },
  {
    subject: "Ta planifikojmë, apo jo tani?",
    heading: ["Ta planifikojmë,", "apo jo tani?"],
    paragraphs: [
      "A e keni ende në mendje pastrimin? Nëse po, na shkruani një fjalë në WhatsApp dhe gjejmë ditën.",
      "Nëse jo tani, s’ka problem: lista ju mbetet.",
    ],
    button: { label: "Na shkruani në WhatsApp", href: whatsappLink(waMessageFor()) },
  },
];

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const serif = "Newsreader,Georgia,'Times New Roman',serif";
const sans = "'Hanken Grotesk',Helvetica,Arial,sans-serif";

/** The page with one button, linked in every email. */
export const unsubscribePageUrl = (token: string) => `${siteUrl}/cregjistrohu/${token}`;
/** The address mail programs POST to for their own "unsubscribe" button (RFC 8058). */
export const oneClickUrl = (token: string) => `${siteUrl}/api/lista/cregjistrim/${token}`;

/** Email `n` (1 to 5) for the person who holds `token`. */
export function renderListEmail(n: number, token: string): { subject: string; html: string; text: string; headers: Record<string, string> } {
  const mail = emails[n - 1];
  if (!mail) throw new RangeError("Unknown list email");
  const leave = unsubscribePageUrl(token);
  const why =
    n === 1
      ? "Këtë email e morët sepse kërkuat listën në limonicleaning.com."
      : "Këtë email e morët sepse pranuat këshilla dhe oferta me email në limonicleaning.com.";
  const p = (t: string) => `<p style="margin:0 0 20px;font:400 18px/1.55 ${sans}">${esc(t)}</p>`;
  const photo = mail.photo
    ? `<tr><td><img src="${siteUrl}${mail.photo.src}" alt="${esc(mail.photo.alt)}" width="600" height="${mail.photo.height}" style="display:block;width:100%;height:auto;border:0"></td></tr>`
    : "";
  const rows = mail.rows
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:2px solid #000000;margin:8px 0 36px">${mail.rows
        .map(
          ([k, v]) =>
            `<tr><td width="112" valign="top" style="padding:14px 12px 14px 0;border-bottom:1px solid #C9C9C9;font:700 17px/1.45 ${sans}">${esc(k)}</td><td valign="top" style="padding:14px 0;border-bottom:1px solid #C9C9C9;font:400 17px/1.45 ${sans}">${esc(v)}</td></tr>`,
        )
        .join("")}</table>`
    : "";
  const closing = mail.closing
    ? `<h2 style="margin:0 0 12px;font:500 30px/1.1 ${serif};letter-spacing:-0.02em">${esc(mail.closing.heading)}</h2>${p(mail.closing.text)}`
    : "";

  const html = `<!doctype html>
<html lang="sq"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(mail.subject)}</title></head>
<body style="margin:0;padding:0;background:#EFEFEF;color:#000000">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EFEFEF"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#FFFFFF">
<tr><td style="background:#000000;padding:18px 28px"><img src="${siteUrl}/images/email/logo.png" alt="" width="38" height="38" style="vertical-align:middle;border:0"><span style="vertical-align:middle;padding-left:12px;color:#FFFFFF;font:600 18px/1 ${sans}">${esc(business.name)}</span></td></tr>
${photo}
<tr><td style="padding:36px 28px 40px">
<h1 style="margin:0 0 20px;font:300 42px/1.02 ${serif};letter-spacing:-0.025em">${esc(mail.heading[0])}<br><span style="font-weight:500">${esc(mail.heading[1])}</span></h1>
${mail.paragraphs.map(p).join("\n")}
${rows}${closing}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:12px 0 32px"><tr><td align="center" height="60" style="background:#F5C518"><a href="${esc(mail.button.href)}" style="display:block;padding:19px 16px;color:#000000;text-decoration:none;font:700 18px/22px ${sans}">${esc(mail.button.label)}</a></td></tr></table>
<p style="margin:0;font:400 17px/1.5 ${sans}">Ekipi i Limoni Cleaning<br><a href="tel:${business.phoneE164}" style="color:#000000">${esc(business.phoneDisplay)}</a></p>
</td></tr>
<tr><td style="background:#EFEFEF;padding:24px 28px;font:400 15px/1.5 ${sans};color:#3A3A3A">${esc(why)} <a href="${leave}" style="color:#000000">Çregjistrohuni këtu.</a></td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    mail.heading.join(" "),
    ...mail.paragraphs,
    ...(mail.rows ? [mail.rows.map(([k, v]) => `${k}: ${v}`).join("\n")] : []),
    ...(mail.closing ? [mail.closing.heading, mail.closing.text] : []),
    `${mail.button.label}: ${mail.button.href}`,
    `Ekipi i Limoni Cleaning\n${business.phoneDisplay}`,
    `${why} Çregjistrohuni: ${leave}`,
  ].join("\n\n");

  return {
    subject: mail.subject,
    html,
    text,
    headers: { "List-Unsubscribe": `<${oneClickUrl(token)}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}
