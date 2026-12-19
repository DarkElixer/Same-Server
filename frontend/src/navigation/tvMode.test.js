import test from "node:test";
import assert from "node:assert/strict";
import { isTvBrowser } from "./tvMode.js";

test("recognize TV browsers and streaming sticks", () => {
  for (const agent of [
    "SMART-TV; Tizen",
    "Web0S",
    "Android TV",
    "Android 11; AFTT Build",
    "BRAVIA",
    "HbbTV/1.5",
  ]) {
    assert.equal(isTvBrowser(agent), true, agent);
  }
});

test("regular browsers stay in the standard layout", () => {
  for (const agent of ["Macintosh Chrome", "Android 15; Pixel 9", "iPad", "Linux x86_64"]) {
    assert.equal(isTvBrowser(agent), false, agent);
  }
});
