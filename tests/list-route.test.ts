import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const signUp = vi.fn();
const stopByEmail = vi.fn();
const findByToken = vi.fn();
const unsubscribe = vi.fn();
const deliverSignUp = vi.fn();
const syncLater = vi.fn();

vi.mock("@/lib/list/subscribers", () => ({ signUp, stopByEmail, findByToken, unsubscribe }));
vi.mock("@/lib/list/after", () => ({ deliverSignUp, syncLater }));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (task: () => unknown) => task(),
}));

const EMAIL = "klienti@example.com";
let ip = 0;
const post = async (body: unknown, from = `10.1.0.${++ip}`) => {
  const { POST } = await import("@/app/api/lista/route");
  return POST(
    new Request("http://localhost/api/lista", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": from },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
};

let errors: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  vi.clearAllMocks();
  signUp.mockResolvedValue({ id: "s1", isNew: true });
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  expect(JSON.stringify(errors.mock.calls)).not.toContain(EMAIL);
  errors.mockRestore();
  vi.unstubAllEnvs();
});

describe("POST /api/lista", () => {
  it("saves the address and sends after the answer", async () => {
    const res = await post({ email: ` ${EMAIL} `, consent: true, source: "footer", utmSource: "ig", utmCampaign: "dhjetor" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(signUp).toHaveBeenCalledWith(
      expect.objectContaining({ email: EMAIL, consent: true, source: "footer", utmSource: "ig", utmCampaign: "dhjetor" }),
    );
    expect(deliverSignUp).toHaveBeenCalledWith({ id: "s1", isNew: true });
  });

  it("answers a new and a known address the same way", async () => {
    signUp.mockResolvedValueOnce({ id: "new", isNew: true }).mockResolvedValueOnce({ id: "known", isNew: false });
    const [a, b] = [await post({ email: EMAIL, source: "footer" }), await post({ email: EMAIL, source: "footer" })];
    expect([a.status, await a.text()]).toEqual([b.status, await b.text()]);
  });

  it.each([undefined, false, "true", "on", 1])("reads consent %j as no", async (consent) => {
    expect((await post({ email: EMAIL, consent, source: "footer" })).status).toBe(200);
    expect(signUp.mock.calls[0][0].consent).toBe(false);
  });

  it("refuses a bad address, an unknown source and a broken body", async () => {
    const bad = await post({ email: "klienti@", source: "footer" });
    expect(bad.status).toBe(400);
    expect((await bad.json()).error).toContain("email të saktë");
    expect((await post({ email: EMAIL, source: "oferta" })).status).toBe(400);
    expect((await post("{")).status).toBe(400);
    expect(signUp).not.toHaveBeenCalled();
  });

  it("answers a filled trap field normally and saves nothing", async () => {
    const res = await post({ email: EMAIL, source: "footer", website: "x" });
    expect(await res.json()).toEqual({ ok: true });
    expect(signUp).not.toHaveBeenCalled();
  });

  it("slows down one visitor who keeps trying", async () => {
    const codes: number[] = [];
    for (let i = 0; i < 6; i++) codes.push((await post({ email: EMAIL, source: "footer" }, "10.9.9.9")).status);
    expect(codes).toEqual([200, 200, 200, 200, 200, 429]);
  });

  it("says so when saving fails, without the address in the log", async () => {
    signUp.mockRejectedValue(new Error(`duplicate key ${EMAIL}`));
    expect((await post({ email: EMAIL, source: "footer" })).status).toBe(500);
    expect(errors).toHaveBeenCalled();
    expect(deliverSignUp).not.toHaveBeenCalled();
  });
});

describe("one-click unsubscribe", () => {
  const params = { params: Promise.resolve({ token: "tok" }) };
  const load = () => import("@/app/api/lista/cregjistrim/[token]/route");
  const request = (method: string) => new Request("http://localhost/api/lista/cregjistrim/tok", { method });

  it("unsubscribes on POST and answers an unknown link the same way", async () => {
    const { POST } = await load();
    findByToken.mockResolvedValue({ id: "s1", unsubscribed: false });
    unsubscribe.mockResolvedValue(true);
    const known = await POST(request("POST"), params);
    expect(unsubscribe).toHaveBeenCalledWith("tok");
    expect(syncLater).toHaveBeenCalledWith("s1");
    findByToken.mockResolvedValue(null);
    const unknown = await POST(request("POST"), params);
    expect([known.status, await known.text()]).toEqual([unknown.status, await unknown.text()]);
    expect(known.status).toBe(200);
  });

  it("only shows the page on GET, because mail scanners open links", async () => {
    const { GET } = await load();
    const res = await GET(request("GET"), params);
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("http://localhost/cregjistrohu/tok");
    expect(unsubscribe).not.toHaveBeenCalled();
  });
});

describe("Resend webhook", () => {
  const key = Buffer.from("a-test-secret-of-some-length").toString("base64");
  const send = async (event: unknown, signWith = key) => {
    const { POST } = await import("@/app/api/lista/webhook/route");
    const body = JSON.stringify(event);
    const ts = String(Math.floor(Date.now() / 1000));
    const signature = createHmac("sha256", Buffer.from(signWith, "base64")).update(`m1.${ts}.${body}`).digest("base64");
    return POST(
      new Request("http://localhost/api/lista/webhook", {
        method: "POST",
        headers: { "svix-id": "m1", "svix-timestamp": ts, "svix-signature": `v1,${signature}` },
        body,
      }),
    );
  };
  const at = "2026-12-26T10:00:00.000Z";
  const mail = (type: string, extra = {}) => ({ type, created_at: at, data: { to: [EMAIL], ...extra } });
  beforeEach(() => vi.stubEnv("RESEND_WEBHOOK_SECRET", `whsec_${key}`));

  it.each([
    ["contact.updated", { type: "contact.updated", created_at: at, data: { email: EMAIL, unsubscribed: true } }],
    ["a permanent bounce", mail("email.bounced", { bounce: { type: "Permanent" } })],
    ["a complaint", mail("email.complained")],
    ["a suppressed address", mail("email.suppressed")],
  ])("stops the address on %s", async (_name, event) => {
    expect((await send(event)).status).toBe(200);
    expect(stopByEmail).toHaveBeenCalledWith([EMAIL], new Date(at));
  });

  it.each([
    ["a contact that is still subscribed", { type: "contact.updated", created_at: at, data: { email: EMAIL, unsubscribed: false } }],
    ["a temporary bounce", mail("email.bounced", { bounce: { type: "Transient" } })],
    ["a delivery", mail("email.delivered")],
  ])("changes nothing on %s", async (_name, event) => {
    expect((await send(event)).status).toBe(200);
    expect(stopByEmail).not.toHaveBeenCalled();
  });

  it("refuses a wrong signature and a missing secret", async () => {
    expect((await send(mail("email.complained"), Buffer.from("another-secret").toString("base64"))).status).toBe(401);
    vi.stubEnv("RESEND_WEBHOOK_SECRET", "");
    expect((await send(mail("email.complained"))).status).toBe(503);
    expect(stopByEmail).not.toHaveBeenCalled();
  });

  it("asks Resend to send the event again when saving fails", async () => {
    stopByEmail.mockRejectedValueOnce(new Error(EMAIL));
    expect((await send(mail("email.complained"))).status).toBe(500);
  });
});
