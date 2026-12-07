const { portalFetch } = require("../services/portalSession");
const { proxySegment: streamProxySegment, proxyManifest } = require("../services/streamProxy");
const { CACHE_TTL } = require("../constants/cache");
const { portalUrl } = require("../services/portalUrl");
const { sendError, v } = require("./http");

// Proxy segment for live streams
exports.proxySegment = async (req, res) => {
  return streamProxySegment(req, res, { isLive: true });
};

// Proxy the master playlist - rewrites variant playlist URLs
exports.proxyMasterPlaylist = async (req, res) => {
  return proxyManifest(req, res, { proxyEndpoint: "/live/proxy/track.m3u8", isTrack: true });
};

// Proxy the track/variant playlist - rewrites segment URLs
exports.proxyTrackPlaylist = async (req, res) => {
  return proxyManifest(req, res, { proxyEndpoint: "/live/proxy/segment" });
};

exports.getLiveStream = async (req, res, next) => {
  try {
    const cmd = v.text(req.body?.cmd, "cmd", 500);
    const data = await portalFetch(portalUrl({ type: "itv", action: "create_link", cmd }));
    const link = data?.js?.cmd;
    if (!link) {
      throw new Error("Live stream link missing in portal response");
    }
    res.status(200).json({ status: "success", data: link });
  } catch (err) {
    sendError(res, err);
  }
};

exports.getCategories = async (req, res, next) => {
  try {
    const data = await portalFetch(portalUrl({ type: "itv", action: "get_genres" }), {
      cacheKey: "live:genres",
      ttl: CACHE_TTL.genres,
    });
    res.status(200).json({ status: "success", data: data.js });
  } catch (err) {
    sendError(res, err);
  }
};

exports.getCategoriesChannel = async (req, res, next) => {
  try {
    const page = v.page(req.query.page);
    const id = v.id(req.params.id, "category id");
    const data = await portalFetch(
      portalUrl({ type: "itv", action: "get_ordered_list", genre: id, force_ch_link_check: "", p: page }),
      { cacheKey: `live:channels:${id}:${page}`, ttl: CACHE_TTL.listings }
    );
    res.status(200).json({ status: "success", data: data.js });
  } catch (err) {
    sendError(res, err);
  }
};
