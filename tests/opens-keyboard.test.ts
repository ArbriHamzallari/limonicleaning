import { describe, expect, it } from "vitest";
import { opensKeyboard } from "@/lib/opens-keyboard";

// The phone action bar hides while a field that opens the on-screen keyboard has focus.
describe("opensKeyboard", () => {
  it("is true for fields the visitor types or picks a value in", () => {
    expect(opensKeyboard({ tagName: "INPUT", type: "text" })).toBe(true);
    expect(opensKeyboard({ tagName: "INPUT", type: "tel" })).toBe(true);
    expect(opensKeyboard({ tagName: "TEXTAREA" })).toBe(true);
    expect(opensKeyboard({ tagName: "SELECT" })).toBe(true);
    expect(opensKeyboard({ tagName: "DIV", isContentEditable: true })).toBe(true);
  });

  it("is false for the price slider, so the bar stays while it is used", () => {
    expect(opensKeyboard({ tagName: "INPUT", type: "range" })).toBe(false);
  });

  it("is false for links and buttons", () => {
    expect(opensKeyboard({ tagName: "A" })).toBe(false);
    expect(opensKeyboard({ tagName: "BUTTON", type: "submit" })).toBe(false);
  });
});
