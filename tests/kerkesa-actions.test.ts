import { beforeEach, describe, expect, it, vi } from "vitest";

// Customer actions on the status link: once the answer is saved, nothing after it may report a failure.
const { WorkflowError, customerAccept, findByToken, notifyOwnerUpdate, queued } = vi.hoisted(() => ({
  WorkflowError: class WorkflowError extends Error {},
  customerAccept: vi.fn(),
  findByToken: vi.fn(),
  notifyOwnerUpdate: vi.fn(),
  queued: [] as (() => unknown)[],
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/server", () => ({ after: (fn: () => unknown) => queued.push(fn) }));
vi.mock("@/lib/rate-limit", () => ({ allowRequest: () => true }));
vi.mock("@/lib/booking/notify-owner", () => ({ notifyOwnerUpdate }));
vi.mock("@/lib/booking/requests", () => ({
  WorkflowError,
  customerAccept,
  findByToken,
  customerCancel: vi.fn(),
  customerDecline: vi.fn(),
  customerReply: vi.fn(),
}));

import { acceptProposal } from "@/app/kerkesa/[token]/actions";
import { newToken } from "@/lib/booking/tokens";

const token = newToken();
const accept = () => {
  const form = new FormData();
  form.set("token", token);
  form.set("proposalId", "p1");
  return acceptProposal(form);
};

describe("customer actions", () => {
  beforeEach(() => {
    queued.length = 0;
    customerAccept.mockReset().mockResolvedValue(undefined);
    findByToken.mockReset().mockResolvedValue({ id: "r1" });
    notifyOwnerUpdate.mockReset().mockResolvedValue(undefined);
  });

  it("confirms a saved answer and tells the owner", async () => {
    await expect(accept()).rejects.toThrow(`redirect:/kerkesa/${token}?u=pranuar`);
    for (const fn of queued) await fn();
    expect(notifyOwnerUpdate).toHaveBeenCalledExactlyOnceWith("r1", "Klienti pranoi ofertën e rishikuar");
  });

  it("confirms a saved answer even when the lookup for the owner's email fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    findByToken.mockRejectedValue(new Error("Ana Test +355690000000"));
    await expect(accept()).rejects.toThrow(`redirect:/kerkesa/${token}?u=pranuar`);
    for (const fn of queued) await fn();
    expect(log).toHaveBeenCalledTimes(1);
    expect(String(log.mock.calls[0])).not.toContain("Ana");
    log.mockRestore();
  });

  it.each([
    ["a refused answer", new WorkflowError("x"), "veprimi"],
    ["a technical failure", new Error("x"), "teknik"],
  ])("reports %s and does not tell the owner", async (_, error, code) => {
    customerAccept.mockRejectedValue(error);
    await expect(accept()).rejects.toThrow(`gabim=${code}`);
    expect(queued).toHaveLength(0);
  });
});
