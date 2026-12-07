const test = require("node:test");
const assert = require("node:assert");
process.env.portal = "portal.example.com";
const { v } = require("./http");
const { portalUrl } = require("../services/portalUrl");

test("validators accept normal input and reject bad input with status 400", () => {
  assert.strictEqual(v.id("123"), "123");
  assert.strictEqual(v.id("*"), "*");
  assert.strictEqual(v.id(undefined), "");
  assert.strictEqual(v.page(undefined), 1);
  assert.strictEqual(v.page("3"), 3);
  for (const bad of ["1&x=2", "../a", "a b"]) assert.throws(() => v.id(bad), (e) => e.status === 400);
  for (const bad of ["0", "-1", "1.5", "abc", "99999"]) assert.throws(() => v.page(bad), (e) => e.status === 400);
  assert.throws(() => v.text("x".repeat(101), "q"), (e) => e.status === 400);
});

test("portalUrl encodes values so a search term cannot inject parameters", () => {
  const u = new URL(portalUrl({ type: "vod", search: "a&action=evil#x" }));
  assert.strictEqual(u.searchParams.get("search"), "a&action=evil#x");
  assert.strictEqual(u.searchParams.get("action"), null);
  assert.strictEqual(u.searchParams.get("JsHttpRequest"), "1-xml");
});
