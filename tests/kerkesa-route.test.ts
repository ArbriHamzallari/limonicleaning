import { beforeEach, describe, expect, it, vi } from "vitest";
import { CATALOG_VERSION } from "@/lib/booking/catalog";

// The workflow and the owner alert are mocked: nothing is saved and nobody is emailed.
const submitRequest = vi.fn();
const findSubmitted = vi.fn();
vi.mock("@/lib/booking/requests", () => ({ submitRequest, findSubmitted }));
const notifyOwnerNewRequest = vi.fn();
vi.mock("@/lib/booking/notify-owner", () => ({ notifyOwnerNewRequest }));
const noteRequest = vi.fn();
vi.mock("@/lib/list/after", () => ({ noteRequest }));
vi.mock("next/server", async (importOriginal) => ({ ...(await importOriginal<typeof import("next/server")>()), after: (task: () => unknown) => task() }));

const { POST } = await import("@/app/api/kerkesa/route");

let ip = 0;
const post = (over: Record<string, unknown> = {}) =>
  POST(
    new Request("http://localhost/api/kerkesa", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": `10.1.0.${++ip}` },
      body: JSON.stringify({
        service: "me-themel",
        answers: { propertyType: "apartament", areaM2: 80 },
        name: "Klient Test",
        phone: "+355690000001",
        zone: "tirane",
        startedAt: Date.now() - 60_000,
        catalogVersion: CATALOG_VERSION,
        ...over,
      }),
    }),
  );

describe("POST /api/kerkesa: catalogue version", () => {
  beforeEach(() => {
    submitRequest.mockReset().mockResolvedValue({ ok: true, requestId: "r1", token: "t1", held: false, duplicate: false });
    findSubmitted.mockReset().mockResolvedValue(null);
  });

  it("accepts a priced request from the current catalogue", async () => {
    expect((await post()).status).toBe(200);
    expect(submitRequest).toHaveBeenCalledOnce();
  });

  it("refuses a form filled in under 3 seconds, but not one from a phone whose clock runs ahead", async () => {
    expect((await post({ startedAt: Date.now() - 1000 })).status).toBe(400);
    expect(submitRequest).not.toHaveBeenCalled();
    expect((await post({ startedAt: Date.now() + 120_000 })).status).toBe(200);
  });

  it.each([undefined, "2026-11-12.1", 7])("refuses a priced request from an older page (version %s) and saves nothing", async (catalogVersion) => {
    const res = await post({ catalogVersion });
    expect(res.status).toBe(409);
    expect(await res.json()).toMatchObject({ code: "prices-updated", error: expect.stringMatching(/Rifreskoni faqen/) });
    expect(submitRequest).not.toHaveBeenCalled();
  });

  it.each([
    ["an older page", { catalogVersion: "2026-11-12.1" }],
    ["a preferred date that has passed", { preferredDate: "2026-01-01" }],
    ["answers the form no longer accepts", { answers: {} }],
  ])("answers a retry of a saved request with its link, despite %s", async (_, over) => {
    notifyOwnerNewRequest.mockReset();
    expect((await post(over)).status).toBeGreaterThanOrEqual(400);
    findSubmitted.mockResolvedValue({ ok: true, requestId: "r1", token: "t1", held: true, duplicate: true });
    const res = await post({ ...over, clientRequestId: "client-req-0001" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, statusUrl: "/kerkesa/t1", held: true });
    expect(findSubmitted).toHaveBeenLastCalledWith("client-req-0001");
    expect(submitRequest).not.toHaveBeenCalled();
    expect(notifyOwnerNewRequest.mock.calls).toEqual([["r1"]]);
  });

  it.each(["lookup", "save"])("a database failure during the %s returns the failure message and logs no personal data", async (step) => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const failure = new Error("Invalid value +355690000001 for Klient Test");
    (step === "lookup" ? findSubmitted : submitRequest).mockRejectedValue(failure);
    const res = await post({ clientRequestId: "client-req-0001" });
    expect(res.status).toBe(500);
    expect((await res.json()).error).toMatch(/Kërkesa nuk u dërgua/);
    expect(log).toHaveBeenCalledOnce();
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/35569|Klient/);
    log.mockRestore();
  });

  it.each([false, true])("announces every saved request to the owner alert, which sends once (duplicate: %s)", async (duplicate) => {
    notifyOwnerNewRequest.mockReset();
    submitRequest.mockResolvedValue({ ok: true, requestId: "r1", token: "t1", held: true, duplicate });
    expect((await post()).status).toBe(200);
    expect(notifyOwnerNewRequest.mock.calls).toEqual([["r1"]]);
  });

  it("does not alert for a demo request or one that was not saved", async () => {
    notifyOwnerNewRequest.mockReset();
    await post({ demo: true });
    submitRequest.mockResolvedValue({ ok: false, code: "failed", message: "Kërkesa nuk u dërgua." });
    await post();
    expect(notifyOwnerNewRequest).not.toHaveBeenCalled();
  });

  it("never loses a request without a calculated price, whatever the version", async () => {
    expect((await post({ catalogVersion: undefined, service: "pas-ndertimit", answers: { propertyType: "apartament" } })).status).toBe(200);
    expect((await post({ catalogVersion: undefined, answers: { propertyType: "apartament", areaM2: "nuk-e-di" } })).status).toBe(200);
    expect(submitRequest).toHaveBeenCalledTimes(2);
  });
});

describe("POST /api/kerkesa: requests from /oferta", () => {
  beforeEach(() => {
    submitRequest.mockReset().mockResolvedValue({ ok: true, requestId: "r1", token: "t1", held: false, duplicate: false });
    findSubmitted.mockReset().mockResolvedValue(null);
  });
  const saved = () => submitRequest.mock.calls[0][0];

  it("saves the timing, the ad name and the click id", async () => {
    const over = { timing: "sa-me-shpejt", utmSource: "meta", utmContent: "uji-i-zi_v2", fbclid: "IwAR2_x-9", pagePath: "/oferta" };
    expect((await post(over)).status).toBe(200);
    expect(saved()).toMatchObject(over);
  });

  it.each([
    ["timing", "neser"],
    ["timing", 3],
    ["utmContent", "ana@mail.com"],
    ["utmContent", "a".repeat(61)],
    ["utmContent", 5],
    ["fbclid", "a b"],
    ["fbclid", "a".repeat(256)],
    ["fbclid", { a: 1 }],
    ["fbclid", "355689000000"],
    ["utmContent", "355689000000"],
  ])("still saves the request when %s is %j, but without that value", async (field, value) => {
    expect((await post({ [field]: value })).status).toBe(200);
    expect(saved()[field]).toBeUndefined();
  });

  it.each(["apartamente", "pas-ndertimit"])("accepts %s without a property type nobody asked for", async (service) => {
    expect((await post({ service, answers: { propertyType: "e-papercaktuar", areaM2: 80 } })).status).toBe(200);
    expect(saved().answers).toEqual({ propertyType: "e-papercaktuar", areaM2: 80 });
  });

  it("refuses it for deep cleaning, where the type decides the price", async () => {
    expect((await post({ answers: { propertyType: "e-papercaktuar", areaM2: 80 } })).status).toBe(400);
    expect(submitRequest).not.toHaveBeenCalled();
  });
});

describe("POST /api/kerkesa: the email list", () => {
  beforeEach(() => {
    submitRequest.mockReset().mockResolvedValue({ ok: true, requestId: "r1", token: "t1", held: false, duplicate: false });
    findSubmitted.mockReset().mockResolvedValue(null);
    noteRequest.mockReset();
  });
  const email = "ana@example.com";

  it("passes on the ticked box with the ad that brought the request", async () => {
    expect((await post({ email, listConsent: true, utmSource: "meta" })).status).toBe(200);
    expect(noteRequest).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ email, consent: true, utmSource: "meta" }));
  });

  it.each([undefined, false, "on", "true", 1, null])("reads %j as no consent, and still saves the request", async (listConsent) => {
    expect((await post({ email, listConsent })).status).toBe(200);
    expect(noteRequest).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ email, consent: false }));
  });

  it("does nothing without an email address, even with the box ticked", async () => {
    expect((await post({ listConsent: true })).status).toBe(200);
    expect(noteRequest).not.toHaveBeenCalled();
  });

  it("does nothing when the request was not saved", async () => {
    submitRequest.mockResolvedValue({ ok: false, code: "failed", message: "Kërkesa nuk u dërgua." });
    await post({ email, listConsent: true });
    expect(noteRequest).not.toHaveBeenCalled();
  });

  it("also runs on a retry of a saved request, in case the first try stopped halfway", async () => {
    findSubmitted.mockResolvedValue({ ok: true, requestId: "r1", token: "t1", held: false, duplicate: true });
    expect((await post({ email, listConsent: true, clientRequestId: "client-req-0001" })).status).toBe(200);
    expect(submitRequest).not.toHaveBeenCalled();
    expect(noteRequest).toHaveBeenCalledOnce();
  });
});
