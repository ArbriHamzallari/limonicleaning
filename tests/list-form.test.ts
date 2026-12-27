import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ListForm } from "@/components/ListForm";
import { ContactStep } from "@/components/offer/OfferFlow";
import { listConsentText } from "@/lib/list/consent";

const nothing = () => {};
const offerForm = (email: string) =>
  renderToStaticMarkup(
    createElement(ContactStep, {
      answers: {},
      startedAt: { current: 0 },
      contact: { name: "", phone: "", email },
      setContact: nothing,
      requestId: () => "id",
      sending: false,
      busy: { current: false },
      setBusy: nothing,
      onSaved: nothing,
    } as Parameters<typeof ContactStep>[0]),
  );
const forms = {
  "the free list": renderToStaticMarkup(createElement(ListForm, { source: "footer" })),
  "the offer request": offerForm("ana@example.com"),
};

describe.each(Object.entries(forms))("consent box in %s", (_, html) => {
  it("is never ticked in advance and never required", () => {
    const boxes = html.match(/<input[^>]*type="checkbox"[^>]*>/g) ?? [];
    expect(boxes).toHaveLength(1);
    expect(boxes[0]).not.toMatch(/checked|required/);
  });

  it("shows the exact sentence that is stored as consent", () => {
    expect(html).toContain(listConsentText);
  });
});

it("tells people that without the tick only the list arrives, and links the privacy page", () => {
  expect(forms["the free list"]).toContain("ju vjen vetëm lista");
  expect(forms["the free list"]).toContain('href="/privatesia"');
});

it("offers the box in the offer request only once an email is written", () => {
  expect(offerForm(" ")).not.toContain('type="checkbox"');
});
