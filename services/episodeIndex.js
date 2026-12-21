// Consecutive episode numbers generally share a feed. Keep only ranges on disk.
function encodeIndex(found) {
  const shows = new Map();
  for (const [key, entry] of found) {
    if (!entry) continue;
    const [show, number] = key.split(":");
    if (!shows.has(show)) shows.set(show, []);
    shows.get(show).push([Number(number), entry.part]);
  }
  const lines = [];
  for (const name of [...shows.keys()].sort()) {
    let last;
    for (const [n, part] of shows.get(name).sort(([a], [b]) => a - b)) {
      if (last && last[3] === part && n === last[2] + 1) last[2] = n;
      else {
        last = [name, n, n, part];
        lines.push(last);
      }
    }
  }
  return lines.map((row) => row.join(":")).join("\n");
}

module.exports = { encodeIndex };
