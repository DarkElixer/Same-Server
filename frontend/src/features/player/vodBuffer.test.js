import test from "node:test";
import assert from "node:assert/strict";
import { bufferedTrack, createSegmentLoader, vodBufferConfig } from "./vodBuffer.js";

function setup(limit = 8) {
  let requests = 0;
  class Loader {
    stats = { loading: {} };
    load(context, config, callbacks) {
      requests++;
      const data = new Uint8Array([1, 2, 3, 4]).buffer;
      this.stats.total = data.byteLength;
      callbacks.onProgress(this.stats, context, data);
      callbacks.onSuccess({ data });
    }
    abort() {}
  }
  const Cached = createSegmentLoader(Loader, limit);
  function load(sn, rangeStart = 0, cancel = false) {
    return new Promise((resolve) => {
      const loader = new Cached();
      loader.load(
        {
          url: "/movie",
          rangeStart,
          rangeEnd: rangeStart + 4,
          frag: { sn, type: "main" },
          responseType: "arraybuffer",
        },
        {},
        { onSuccess: ({ data }) => resolve(data) },
      );
      if (cancel) {
        loader.abort();
        queueMicrotask(() => resolve(null));
      }
    });
  }
  return { load, requests: () => requests };
}

test("rewinds reuse independent bytes and distinguish byte ranges", async () => {
  const { load, requests } = setup();
  new Uint8Array(await load(1)).fill(0);
  new Uint8Array(await load(1)).fill(0);
  assert.equal(new Uint8Array(await load(1))[0], 1);
  assert.equal(requests(), 1);
  await load(1, 4);
  assert.equal(requests(), 2);
  assert.equal(await load(1, 0, true), null);
});

test("the byte cap evicts the least recently used segment and skips oversized segments", async () => {
  const { load, requests } = setup();
  for (const sn of [1, 2, 1, 3, 1]) await load(sn);
  assert.equal(requests(), 3);
  await load(2);
  assert.equal(requests(), 4);
  const tiny = setup(3);
  await tiny.load(1);
  await tiny.load(1);
  assert.equal(tiny.requests(), 2);
});

test("the timeline preserves gaps and clears empty ranges", () => {
  const buffered = { length: 2, start: (i) => [10, 60][i], end: (i) => [30, 90][i] };
  assert.match(bufferedTrack({ buffered, duration: 100 }), /transparent 30.000%, transparent 60.000%/);
  assert.equal(bufferedTrack({ buffered: { length: 0 }, duration: 100 }), "none");
});

test("unknown memory and data saver use conservative playback windows", () => {
  assert.equal(vodBufferConfig(Object, {}).backBufferLength, 60);
  assert.equal(vodBufferConfig(Object, { deviceMemory: 8 }).maxMaxBufferLength, 120);
  assert.equal(
    vodBufferConfig(Object, { deviceMemory: 8, connection: { saveData: true } }).maxMaxBufferLength,
    30,
  );
});
