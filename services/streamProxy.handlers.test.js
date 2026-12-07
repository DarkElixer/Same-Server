const test = require("node:test");
const assert = require("node:assert");
const Module = require("module");
const { EventEmitter } = require("events");
const { PassThrough } = require("stream");

process.env.portal = "portal.example.com";
process.env.mac = "aa:bb";

let lastCall;
let reply = () => ({ status: 200, headers: {}, data: "" });
const load = Module._load;
Module._load = function (request, ...rest) {
  if (request === "axios") {
    return {
      get: async (url, opts) => { lastCall = { url, opts }; return reply(); },
      isCancel: () => false,
    };
  }
  return load.call(this, request, ...rest);
};
const { proxyManifest, proxySegment } = require("./streamProxy");
Module._load = load;

function fakeRes() {
  const res = new PassThrough();
  Object.assign(res, { headers: {}, code: 200, body: undefined, headersSent: false });
  res.status = (c) => ((res.code = c), res);
  res.setHeader = (k, v) => { res.headers[k.toLowerCase()] = v; };
  res.send = (b) => { res.body = b; return res; };
  return res;
}
const fakeReq = (url) => Object.assign(new EventEmitter(), { query: { url }, headers: {} });

test("manifest: rewrites through the proxy, never caches, cookie only for the portal", async () => {
  reply = () => ({ status: 200, headers: {}, data: "#EXTM3U\n#EXTINF:4,\nseg.ts\n", request: {} });
  const res = fakeRes();
  await proxyManifest(fakeReq("http://portal.example.com/live/index.m3u8"), res, { proxyEndpoint: "/vod/proxy/segment" });
  assert.match(res.body, /\/vod\/proxy\/segment\?url=http%3A%2F%2Fportal\.example\.com%2Flive%2Fseg\.ts/);
  assert.strictEqual(res.headers["cache-control"], "no-store");
  assert.ok(lastCall.opts.headers.Cookie, "portal host gets the device cookie");

  await proxyManifest(fakeReq("https://cdn.example.org/a/index.m3u8"), fakeRes(), { proxyEndpoint: "/x" });
  assert.strictEqual(lastCall.opts.headers.Cookie, undefined, "foreign host must not get the cookie");
  assert.ok(lastCall.opts.maxContentLength > 0 && lastCall.opts.timeout > 0, "limits are set");
});

test("blocked targets are refused before any upstream call", async () => {
  lastCall = undefined;
  const res = fakeRes();
  await proxyManifest(fakeReq("http://169.254.169.254/latest"), res, {});
  assert.strictEqual(res.code, 400);
  assert.strictEqual(lastCall, undefined);
});

test("segment cache policy: live never cached, VOD private only", async () => {
  for (const [isLive, expected] of [[true, "no-store"], [false, "private, max-age=3600"]]) {
    reply = () => ({ status: 200, headers: { "content-type": "video/mp2t" }, data: new PassThrough().end("x") });
    const res = fakeRes();
    await proxySegment(fakeReq("https://cdn.example.org/s.ts"), res, { isLive });
    assert.strictEqual(res.headers["cache-control"], expected);
  }
});
