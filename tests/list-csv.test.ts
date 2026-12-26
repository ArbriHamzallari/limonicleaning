import { expect, it } from "vitest";
import { toCsv } from "@/lib/list/csv";

it("starts with the mark Excel needs for Albanian letters and writes dates and empty cells plainly", () => {
  expect(toCsv([["burimi", null, 3, true, new Date("2026-12-26T10:00:00Z")]])).toBe("\uFEFFburimi,,3,true,2026-12-26T10:00:00.000Z\r\n");
});

it("quotes commas, quotes and line breaks", () => {
  expect(toCsv([['a,b', 'a"b', "a\nb"]])).toBe('\uFEFF"a,b","a""b","a\nb"\r\n');
});

it.each(["=1+1", "+1", "-1", "@SUM(A1)", "\t=1", "\r=1"])("never lets %j run as a formula", (value) => {
  expect(toCsv([[value]])).toContain(`'${value}`);
});
