import test from "node:test";
import assert from "node:assert/strict";
import { nearest } from "./direction.js";
import { remoteKey } from "./keys.js";

const box = (left, top, width = 90, height = 80) => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});
const origin = box(100, 100);

test("arrows follow the same row and column in a grid", () => {
  const candidates = [
    { node: "next", rect: box(200, 100) },
    { node: "previous", rect: box(0, 100) },
    { node: "above", rect: box(100, 0) },
    { node: "below", rect: box(100, 200) },
    { node: "diagonal", rect: box(200, 200) },
  ];
  for (const [key, expected] of Object.entries({
    ArrowRight: "next",
    ArrowLeft: "previous",
    ArrowUp: "above",
    ArrowDown: "below",
  }))
    assert.equal(nearest(origin, candidates, key), expected);
});

test("horizontal movement stops at row ends and skips nested buttons", () => {
  assert.equal(
    nearest(
      origin,
      [
        { node: "other row", rect: box(200, 200) },
        { node: "overlay", rect: box(145, 105, 40, 40) },
      ],
      "ArrowRight",
    ),
    undefined,
  );
});

test("a nearby wide control takes precedence over a distant aligned one", () => {
  assert.equal(
    nearest(
      origin,
      [
        { node: "later", rect: box(100, 400) },
        { node: "seek", rect: box(0, 200, 700, 30) },
      ],
      "ArrowDown",
    ),
    "seek",
  );
});

test("named keys and remote codes are recognized without swallowing normal text", () => {
  for (const keyCode of [4, 461, 10009]) assert.equal(remoteKey({ key: "Unidentified", keyCode }), "Back");
  for (const keyCode of [13, 23, 66]) assert.equal(remoteKey({ keyCode }), "Select");
  assert.equal(remoteKey({ key: "b", keyCode: 66 }), "b");
  assert.equal(remoteKey({ key: "OK" }), "Select");
  assert.equal(remoteKey({ key: "BrowserBack" }), "Back");
  assert.equal(remoteKey({ keyCode: 39 }), "ArrowRight");
});
