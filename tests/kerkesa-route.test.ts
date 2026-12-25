import { beforeEach, describe, expect, it, vi } from "vitest";
import { CATALOG_VERSION } from "@/lib/booking/catalog";

// The workflow and the owner alert are mocked: nothing is saved and nobody is emailed.
const submitRequest = vi.fn();
const findSubmitted = vi.fn();
vi.mock("@/lib/booking/requests", () => ({ submitRequest, findSubmitted }));
const notifyOwnerNewRequest = vi.fn();
vi.mock("@/lib/booking/notify-owner", () => ({ notifyOwnerNewRequest }));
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
    expect(notifyOwnerNewRequest).not.toHaveBeenCalled();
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

  it.each([
    [false, [["r1"]]],
    [true, []],
  ])("alerts the owner once per saved request (duplicate: %s)", async (duplicate, calls) => {
    notifyOwnerNewRequest.mockReset();
    submitRequest.mockResolvedValue({ ok: true, requestId: "r1", token: "t1", held: true, duplicate });
    expect((await post()).status).toBe(200);
    expect(notifyOwnerNewRequest.mock.calls).toEqual(calls);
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
