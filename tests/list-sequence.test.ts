import { describe, expect, it } from "vitest";
import { LIST_EMAIL_COUNT, renderListEmail } from "@/lib/list/emails";
import { nextAfter } from "@/lib/list/subscribers";
import { DEEP_CLEAN_RATE_LEK, deepCleanExampleTotal } from "@/lib/quote";

const TOKEN = "t".repeat(43);
const all = Array.from({ length: LIST_EMAIL_COUNT }, (_, i) => renderListEmail(i + 1, TOKEN));

describe("list schedule", () => {
  it("sends on days 0, 2, 5, 9 and 14, whatever the hour of the sign-up", () => {
    for (const hour of ["00:01", "05:59", "23:59"]) {
      let at = new Date(`2026-12-26T${hour}:00Z`);
      const days: string[] = [];
      for (let step = 1; step < LIST_EMAIL_COUNT; step++) {
        const due = nextAfter(step, at)!;
        days.push(due.toISOString());
        at = new Date(due.getTime() + 6 * 3600_000); // the daily run
      }
      expect(days).toEqual(["2026-12-28", "2026-12-31", "2027-01-04", "2027-01-09"].map((d) => `${d}T00:00:00.000Z`));
    }
  });

  it("ends after the last email", () => {
    expect(nextAfter(LIST_EMAIL_COUNT, new Date())).toBeNull();
  });
});

describe("list emails", () => {
  it.each(all.map((m, i) => [i + 1, m] as const))("email %i has a way out and follows the copy rules", (_n, m) => {
    for (const body of [m.html, m.text]) {
      expect(body).toContain(`/cregjistrohu/${TOKEN}`);
      expect(body).not.toMatch(/[—–→✓]|Arbri|undefined|falas/);
    }
    expect(m.headers["List-Unsubscribe"]).toMatch(new RegExp(`^<https://[^>]+/api/lista/cregjistrim/${TOKEN}>$`));
    expect(m.headers["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    // The logo and one photo at most.
    expect(m.html.match(/<img /g)!.length).toBeLessThanOrEqual(2);
  });

  it("takes the price from the price file", () => {
    expect(all[2].text).toContain(`${DEEP_CLEAN_RATE_LEK} lekë të reja/m²`);
    expect(all[2].text).toContain(deepCleanExampleTotal);
  });

  it("does not know a sixth email", () => {
    expect(() => renderListEmail(6, TOKEN)).toThrow();
  });
});
