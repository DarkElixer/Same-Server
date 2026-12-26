import assert from "node:assert/strict";
import test from "node:test";
import { nextBar } from "./titleBar.js";

test("the bar gives way to the sheet, returns on scroll up and clears over the artwork", () => {
  const steps = [
    [400, 10, "over"],
    [30, 10, "over"], // partly covered
    [40, -10, "over"], // changed their mind: nothing jumps in
    [0, 10, "hidden"],
    [-500, 10, "hidden"],
    [-490, -10, "shown"],
    [-490, 0, "shown"],
    [-480, 10, "hidden"],
    [0, -480, "hidden"], // a short tab was opened
    [20, -10, "shown"],
    [64, -10, "over"],
  ];
  let bar = "over";
  for (const [top, delta, expected] of steps) {
    bar = nextBar(bar, { top, height: 64, delta });
    assert.equal(bar, expected, `top ${top}, delta ${delta}`);
  }
});
