import { describe, expect, it } from "vitest";
import { faqEntries, homeFaq } from "@/lib/content";
import { guarantee } from "@/lib/guarantee";

const everything = JSON.stringify(guarantee);

describe("guarantee", () => {
  it("states the 24 hours and the written offer everywhere the terms are given", () => {
    for (const text of [guarantee.text, guarantee.faq.answer]) {
      expect(text).toContain("24 orë");
      expect(text).toMatch(/e shkruara në ofert/);
    }
    expect(guarantee.offerLine).toContain("24 orë");
  });

  it("never promises money back or full satisfaction", () => {
    expect(everything).not.toMatch(/rimburs|kthejmë paratë|kthim parash|100\s?%|kënaqësi/i);
  });

  it("is the same entry on the homepage and on /faq", () => {
    expect(homeFaq).toContain(guarantee.faq);
    expect(faqEntries).toContain(guarantee.faq);
  });

  it("is second of the five homepage questions", () => {
    expect(homeFaq).toHaveLength(5);
    expect(homeFaq[1]).toBe(guarantee.faq);
  });
});
