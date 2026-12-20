import test from "node:test";
import assert from "node:assert/strict";
import { watchPlayback } from "./playbackWatchdog.js";

function setup(t) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const video = Object.assign(new EventTarget(), { currentTime: 0, paused: true });
  const stall = t.mock.fn();
  const dispose = watchPlayback(video, stall);
  const emit = (name) => video.dispatchEvent(new Event(name));
  const tick = (ms) => t.mock.timers.tick(ms);
  return { video, stall, dispose, emit, tick };
}

test("a frozen media clock triggers recovery without an error or waiting event", (t) => {
  const { video, stall, emit, tick } = setup(t);
  video.paused = false;
  emit("play");
  tick(14999);
  emit("timeupdate");
  assert.equal(stall.mock.callCount(), 0);
  tick(1);
  assert.equal(stall.mock.callCount(), 1);
});

test("real progress and seeks restart the timer, repeated waiting events do not", (t) => {
  const { video, stall, emit, tick } = setup(t);
  video.paused = false;
  emit("play");
  tick(10000);
  video.currentTime = 10;
  emit("timeupdate");
  tick(10000);
  video.currentTime = 70;
  emit("seeking");
  tick(14000);
  emit("waiting");
  emit("waiting");
  assert.equal(stall.mock.callCount(), 0);
  tick(1000);
  assert.equal(stall.mock.callCount(), 1);
});

test("paused, ended, failed and detached players do not reconnect", (t) => {
  const { video, stall, emit, tick, dispose } = setup(t);
  tick(20000);
  video.paused = false;
  for (const event of ["pause", "ended", "error"]) {
    emit("play");
    emit(event);
    tick(20000);
  }
  emit("play");
  dispose();
  emit("play");
  tick(20000);
  assert.equal(stall.mock.callCount(), 0);
});
