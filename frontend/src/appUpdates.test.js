import test from "node:test";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
import { applyUpdates } from "./appUpdates.js";

function setup({ controller = {}, waiting = null, busy = false } = {}) {
  const state = { busy, messages: 0, reloads: 0 };
  const workers = Object.assign(new EventTarget(), { controller });
  const worker = { postMessage: () => state.messages++ };
  const registration = Object.assign(new EventTarget(), { waiting: waiting && worker });
  applyUpdates(workers, registration, { busy: () => state.busy, reload: () => state.reloads++, retry: 5 });
  return { state, takeControl: () => workers.dispatchEvent(new Event("controllerchange")) };
}

test("a ready update is applied and reloads without asking", () => {
  const { state, takeControl } = setup({ waiting: true });
  assert.equal(state.messages, 1);
  takeControl();
  assert.equal(state.reloads, 1);
});

test("an update waits until the viewer is free, then applies once", async () => {
  const { state } = setup({ waiting: true, busy: true });
  await wait(20);
  assert.equal(state.messages, 0);
  state.busy = false;
  await wait(30);
  assert.equal(state.messages, 1);
});

test("a busy tab reloads later when another tab applied the update", async () => {
  const { state, takeControl } = setup({ busy: true });
  takeControl();
  assert.equal(state.reloads, 0);
  state.busy = false;
  await wait(30);
  assert.equal(state.reloads, 1);
});

test("the first install does not reload", () => {
  const { state, takeControl } = setup({ controller: null });
  takeControl();
  assert.equal(state.reloads, 0);
});
