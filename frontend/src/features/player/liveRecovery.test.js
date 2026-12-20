import test from "node:test";
import assert from "node:assert/strict";
import { createLiveRecovery } from "./liveRecovery.js";

test("duplicate media and HLS failures share a bounded retry budget", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const recovery = createLiveRecovery();
  const retry = t.mock.fn();
  const stop = t.mock.fn();
  for (const [i, delay] of [1000, 2000, 4000].entries()) {
    recovery.fail(retry, stop);
    recovery.fail(retry, stop);
    t.mock.timers.tick(delay - 1);
    assert.equal(retry.mock.callCount(), i);
    t.mock.timers.tick(1);
    assert.equal(retry.mock.callCount(), i + 1);
    recovery.clear();
    recovery.playing();
    t.mock.timers.tick(5000);
  }
  recovery.fail(retry, stop);
  assert.equal(stop.mock.callCount(), 1);
  recovery.reset();
  recovery.fail(retry, stop);
  t.mock.timers.tick(1000);
  assert.equal(retry.mock.callCount(), 4);
});

test("stable playback resets backoff and leaving cancels a scheduled reconnect", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const recovery = createLiveRecovery();
  const retry = t.mock.fn();
  recovery.fail(retry, assert.fail);
  t.mock.timers.tick(1000);
  recovery.clear();
  recovery.playing();
  t.mock.timers.tick(30000);
  recovery.fail(retry, assert.fail);
  t.mock.timers.tick(1000);
  assert.equal(retry.mock.callCount(), 2);
  recovery.clear();
  recovery.fail(retry, assert.fail);
  recovery.clear();
  t.mock.timers.tick(10000);
  assert.equal(retry.mock.callCount(), 2);
});

test("coming online after exhaustion reconnects once and renews the retry budget", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const network = new EventTarget();
  const recovery = createLiveRecovery();
  const retry = t.mock.fn();
  const exhausted = t.mock.fn();
  for (const action of ["online", "reset", "clear"]) {
    recovery.reset();
    for (const delay of [1000, 2000, 4000]) {
      recovery.fail(retry, assert.fail, network);
      t.mock.timers.tick(delay);
      recovery.clear();
    }
    recovery.fail(retry, exhausted, network);
    const count = retry.mock.callCount();
    if (action !== "online") recovery[action]();
    network.dispatchEvent(new Event("online"));
    network.dispatchEvent(new Event("online"));
    assert.equal(retry.mock.callCount(), count + Number(action === "online"));
    if (action === "online") {
      recovery.clear();
      recovery.fail(retry, assert.fail, network);
      t.mock.timers.tick(1000);
      assert.equal(retry.mock.callCount(), count + 2);
    }
  }
  assert.equal(exhausted.mock.callCount(), 3);
});
