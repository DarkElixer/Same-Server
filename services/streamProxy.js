const axios = require("axios");
const dns = require("dns");
const net = require("net");
const { URL } = require("url");
const { headers: defaultHeaders } = require("../constants/data");
const { httpAgent, httpsAgent } = require("./portalClient");

function isPrivateIp(ip) {
  const v = net.isIP(ip);
  if (v === 4) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 ||
      (a === 100 && b >= 64 && b <= 127) || // CGNAT
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    );
  }
  if (v === 6) {
    const l = ip.toLowerCase();
    const mapped = l.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateIp(mapped[1]);
    const hex = l.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/); // URL parser's normalized form
    if (hex) {
      const n = (parseInt(hex[1], 16) << 16) | parseInt(hex[2], 16);
      return isPrivateIp([n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255].join("."));
    }
    return l === "::" || l === "::1" || /^f[cd]/.test(l) || /^fe[89ab]/.test(l);
  }
  return false;
}

function isPrivateHost(hostname) {
  if (!hostname || hostname === "localhost") return true;
  return isPrivateIp(hostname.replace(/^\[|\]$/g, ""));
}

// Optional comma-separated suffix allowlist, e.g. "cdn.example.com,example.net".
function isAllowedHost(hostname) {
  const list = (process.env.PROXY_ALLOWED_HOSTS || "").split(",").map((h) => h.trim().toLowerCase()).filter(Boolean);
  if (!list.length || isPortalHost(hostname)) return true;
  const h = hostname.toLowerCase();
  return list.some((a) => h === a || h.endsWith(`.${a}`));
}

// Re-checks the resolved address at connect time, so a public-looking name that
// resolves to a private IP (or a redirect to one) is refused.
function safeLookup(hostname, options, cb) {
  dns.lookup(hostname, options, (err, address, family) => {
    if (err) return cb(err);
    const list = Array.isArray(address) ? address : [{ address, family }];
    if (list.some((a) => isPrivateIp(a.address))) return cb(new Error("Blocked private address"));
    cb(null, address, family);
  });
}

function validateUrl(u) {
  return (u.protocol === "http:" || u.protocol === "https:") && !isPrivateHost(u.hostname) && isAllowedHost(u.hostname);
}

function parseProxyUrl(raw) {
  if (typeof raw !== "string" || !raw) return null;
  let u;
  try {
    u = new URL(decodeURIComponent(raw));
  } catch {
    return null;
  }
  return validateUrl(u) ? u.href : null;
}

// The portal device cookie must only ever reach the portal itself.
function isPortalHost(hostname) {
  try {
    return new URL(`http://${process.env.portal}`).hostname === hostname;
  } catch {
    return false;
  }
}

function getCleanProxyHeaders(req, targetUrl) {
  const clean = {};
  if (isPortalHost(new URL(targetUrl).hostname)) Object.assign(clean, defaultHeaders);
  if (req.headers["range"]) clean["range"] = req.headers["range"];
  if (req.headers["accept"]) clean["accept"] = req.headers["accept"];
  if (req.headers["user-agent"]) clean["user-agent"] = req.headers["user-agent"];
  return clean;
}

// Shared axios options: guarded DNS, bounded redirects that are re-validated and
// lose the cookie if they leave the portal host.
function upstreamOptions(req, url, extra) {
  return {
    headers: getCleanProxyHeaders(req, url),
    httpAgent,
    httpsAgent,
    lookup: safeLookup,
    maxRedirects: 3,
    timeout: 15000,
    beforeRedirect: (opts) => {
      if (!validateUrl(new URL(opts.href || `${opts.protocol}//${opts.hostname}${opts.path}`))) {
        throw new Error("Blocked redirect target");
      }
      if (!isPortalHost(opts.hostname) && opts.headers) delete opts.headers.Cookie;
    },
    ...extra,
  };
}

const ALLOWED_HEADERS = [
  "content-type",
  "content-length",
  "accept-ranges",
  "content-range",
  "last-modified",
  "etag",
];

async function proxySegment(req, res, { isLive = false } = {}) {
  const segmentUrl = parseProxyUrl(req.query.url);
  if (!segmentUrl) {
    return res.status(400).send("Invalid or blocked segment URL");
  }

  try {
    const response = await axios.get(segmentUrl, upstreamOptions(req, segmentUrl, { responseType: "stream" }));

    res.status(response.status);

    ALLOWED_HEADERS.forEach((h) => {
      if (response.headers[h]) {
        res.setHeader(h, response.headers[h]);
      }
    });

    if (isLive) {
      res.setHeader("Cache-Control", "no-store");
    } else {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    }

    req.on("close", () => {
      if (response.data && typeof response.data.destroy === "function") {
        response.data.destroy();
      }
    });

    response.data.on("error", (err) => {
      console.error("[streamProxy] Upstream segment stream error:", err.message);
      if (!res.headersSent) {
        res.status(500).send("Segment proxy error");
      } else {
        res.destroy();
      }
    });

    response.data.pipe(res);
  } catch (error) {
    console.error("[streamProxy] Segment fetch error:", error.message);
    if (!res.headersSent) {
      res.status(500).send("Segment proxy error");
    } else {
      res.destroy();
    }
  }
}

async function proxyManifest(req, res, { proxyEndpoint, isTrack = false, replaceTrack = false } = {}) {
  const originalUrl = parseProxyUrl(req.query.url);
  if (!originalUrl) {
    return res.status(400).send("Invalid or blocked manifest URL");
  }

  const baseUrl = originalUrl.substring(0, originalUrl.lastIndexOf("/") + 1);

  try {
    let fetchUrl = originalUrl;
    if (replaceTrack) {
      fetchUrl = originalUrl.replace(/index.m3u8|video.m3u8/g, "tracks-v1a1/mono.m3u8");
    }

    const response = await axios.get(fetchUrl, upstreamOptions(req, fetchUrl, { responseType: "text" }));

    const m3u8Content = response.data;
    const rewrittenManifest = m3u8Content
      .split("\n")
      .map((line) => {
        if (line.startsWith("#") || line.trim() === "") return line;

        const cleanLine = line.split("?")[0];
        const isM3u8 = cleanLine.endsWith(".m3u8");
        const isTs = cleanLine.endsWith(".ts");

        if (isM3u8 || isTs) {
          const absoluteUrl = line.startsWith("http") ? line : new URL(line, baseUrl).href;
          let targetProxy = proxyEndpoint;

          if (isTrack && isM3u8) {
            targetProxy = "/live/proxy/track.m3u8";
          } else if (isTrack && isTs) {
            targetProxy = "/live/proxy/segment";
          }

          return `${targetProxy}?url=${encodeURIComponent(absoluteUrl)}`;
        }

        return line;
      })
      .join("\n");

    res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
    res.setHeader("Cache-Control", "no-store");
    res.send(rewrittenManifest);
  } catch (error) {
    console.error("[streamProxy] Manifest proxy error:", error.message);
    if (!res.headersSent) {
      res.status(500).send("Manifest proxy error");
    } else {
      res.destroy();
    }
  }
}

module.exports = {
  parseProxyUrl,
  isPrivateIp,
  getCleanProxyHeaders,
  proxySegment,
  proxyManifest,
};
