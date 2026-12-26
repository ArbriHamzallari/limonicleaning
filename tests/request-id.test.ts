// One id per version of the form. The server answers a repeated id with the request it already
// saved, so an edited form that kept its id would lose the edits without any message.
import { describe, expect, it } from "vitest";
import { requestIdFor } from "@/lib/booking/client-id";

const form = { name: "Ana", phone: "0690000000", mediaIds: ["a"] };

describe("the id a booking request is sent with", () => {
  it("stays the same when the same form is sent again", () => {
    const idFor = requestIdFor();
    const first = idFor(form);
    expect(first).toMatch(/^[A-Za-z0-9-]{8,64}$/);
    expect(idFor({ ...form })).toBe(first);
  });
  it("changes when any field was edited between two attempts", () => {
    const idFor = requestIdFor();
    const first = idFor(form);
    const second = idFor({ ...form, phone: "0690000001" });
    expect(second).not.toBe(first);
    expect(idFor({ ...form, phone: "0690000001" })).toBe(second);
    expect(idFor({ ...form, phone: "0690000001", mediaIds: [] })).not.toBe(second);
  });
  it("is different for every form", () => {
    expect(requestIdFor()(form)).not.toBe(requestIdFor()(form));
  });
});
