import test from "node:test";
import assert from "node:assert/strict";
import { createPlaybackCheckpoint } from "./playbackCheckpoint.js";

test("retries keep the failure position through teardown and failed replacement streams", () => {
  const checkpoint = createPlaybackCheckpoint(15, true);
  checkpoint.track({ readyState: 4, currentTime: 32 });
  checkpoint.interrupt({ currentTime: 32.78 });
  checkpoint.setPlaying(false);
  assert.equal(checkpoint.track({ readyState: 1, currentTime: 0 }), false);
  checkpoint.interrupt({ currentTime: 0 });
  checkpoint.interrupt({ currentTime: 0.1 });
  assert.equal(checkpoint.position, 32.78);
  assert.equal(checkpoint.playing, true);
  checkpoint.restored();
  assert.equal(checkpoint.track({ readyState: 4, currentTime: 34 }), true);
  assert.equal(checkpoint.position, 34);
});

test("a failure before metadata loads preserves saved progress", () => {
  const checkpoint = createPlaybackCheckpoint(120, true);
  checkpoint.track({ readyState: 0, currentTime: 0 });
  checkpoint.interrupt({ currentTime: NaN });
  assert.equal(checkpoint.position, 120);
});

test("backward seeks and paused playback survive recovery", () => {
  const checkpoint = createPlaybackCheckpoint(25, true);
  checkpoint.track({ readyState: 3, currentTime: 6.5 });
  checkpoint.setPlaying(false);
  checkpoint.interrupt({ currentTime: 0 });
  assert.equal(checkpoint.position, 6.5);
  assert.equal(checkpoint.playing, false);
  checkpoint.restored();
  checkpoint.track({ readyState: 4, currentTime: 0 });
  assert.equal(checkpoint.position, 0);
});
