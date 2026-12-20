const MiB = 1024 * 1024;

// One cache per HLS instance. Never share signed URLs across titles or sessions.
export function createSegmentLoader(BaseLoader, limit) {
  const entries = new Map();
  let bytes = 0;

  function remember(key, data) {
    if (!data.byteLength || data.byteLength > limit || entries.has(key)) return;
    while (bytes + data.byteLength > limit || entries.size >= 256) {
      const oldest = entries.keys().next().value;
      bytes -= entries.get(oldest).byteLength;
      entries.delete(oldest);
    }
    // The demux worker may take ownership of the original ArrayBuffer.
    entries.set(key, data.slice(0));
    bytes += data.byteLength;
  }

  return class SegmentLoader extends BaseLoader {
    load(context, config, callbacks) {
      const { url, rangeStart, rangeEnd, frag } = context;
      if (context.part || frag.type === "subtitle" || context.responseType !== "arraybuffer") {
        return super.load(context, config, callbacks);
      }
      const key = JSON.stringify([url, rangeStart, rangeEnd, frag.type, frag.sn]);
      const cached = entries.get(key);
      if (!cached) {
        return super.load(context, config, {
          ...callbacks,
          // The default XHR loader delivers the complete segment before onSuccess.
          onProgress(stats, ctx, data, xhr) {
            if (data instanceof ArrayBuffer && data.byteLength === stats.total) remember(key, data);
            callbacks.onProgress?.(stats, ctx, data, xhr);
          },
        });
      }

      entries.delete(key);
      entries.set(key, cached);
      this.context = context;
      this.callbacks = callbacks;
      const { stats } = this;
      stats.loading.start = performance.now();
      queueMicrotask(() => {
        if (this.context !== context || stats.aborted) return;
        const data = cached.slice(0);
        stats.loaded = stats.total = data.byteLength;
        stats.loading.first = stats.loading.end = performance.now();
        callbacks.onProgress?.(stats, context, data, null);
        if (this.context === context && !stats.aborted) {
          callbacks.onSuccess({ url, data, code: 200 }, stats, context, null);
        }
      });
    }

    abort() {
      if (!this.loader) this.stats.aborted = true;
      super.abort();
    }
  };
}

export function vodBufferConfig(BaseLoader, device) {
  const large = device.deviceMemory >= 8 && !device.connection?.saveData;
  return {
    fLoader: createSegmentLoader(BaseLoader, (large ? 32 : 16) * MiB),
    maxBufferLength: device.connection?.saveData ? 15 : 30,
    maxMaxBufferLength: device.connection?.saveData ? 30 : large ? 120 : 60,
    maxBufferSize: (large ? 24 : 12) * MiB,
    backBufferLength: large ? 120 : 60,
  };
}

export function bufferedTrack(video) {
  const { buffered, duration } = video;
  if (!Number.isFinite(duration) || duration <= 0 || !buffered.length) return "none";
  const stops = [];
  const percent = (time) => Math.min(100, (time / duration) * 100).toFixed(3) + "%";
  for (let i = 0; i < buffered.length; i++) {
    const start = percent(buffered.start(i));
    const end = percent(buffered.end(i));
    stops.push(`transparent ${start}, #ffffff94 ${start} ${end}, transparent ${end}`);
  }
  return `linear-gradient(to right, ${stops.join(", ")})`;
}
