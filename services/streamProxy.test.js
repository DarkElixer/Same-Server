const test = require("node:test");
const assert = require("node:assert");

process.env.portal = "portal.example.com:8080";
process.env.mac = "00:11:22:33:44:55";
const { parseProxyUrl, isPrivateIp, getCleanProxyHeaders } = require("./streamProxy");

test("blocks private, loopback, mapped and non-http targets", () => {
  for (const u of [
    "http://127.0.0.1/a", "http://10.1.2.3/a", "http://169.254.169.254/", "http://100.64.0.1/",
    "http://[::1]/", "http://[::ffff:127.0.0.1]/", "http://[fd00::1]/", "http://localhost/", "file:///etc/passwd",
  ]) assert.strictEqual(parseProxyUrl(encodeURIComponent(u)), null, u);
  assert.ok(parseProxyUrl(encodeURIComponent("https://cdn.example.org/a.ts")));
  assert.strictEqual(isPrivateIp("8.8.8.8"), false);
});

test("PROXY_ALLOWED_HOSTS restricts hosts but always permits the portal", () => {
  process.env.PROXY_ALLOWED_HOSTS = "good.example";
  assert.ok(parseProxyUrl("https://a.good.example/x"));
  assert.strictEqual(parseProxyUrl("https://evil.example/x"), null);
  assert.ok(parseProxyUrl("http://portal.example.com:8080/x"));
  delete process.env.PROXY_ALLOWED_HOSTS;
});

test("portal cookie is only sent to the portal host", () => {
  const req = { headers: { range: "bytes=0-1" } };
  assert.ok(getCleanProxyHeaders(req, "http://portal.example.com:8080/s").Cookie);
  assert.strictEqual(getCleanProxyHeaders(req, "http://cdn.other.com/s").Cookie, undefined);
  assert.strictEqual(getCleanProxyHeaders(req, "http://cdn.other.com/s").range, "bytes=0-1");
});
