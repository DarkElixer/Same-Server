const { stripAdultCategories } = require("../constants/data");
const { portalFetch } = require("../services/portalSession");
const { proxySegment: streamProxySegment, proxyManifest } = require("../services/streamProxy");
const { CACHE_TTL } = require("../constants/cache");
const { portalUrl } = require("../services/portalUrl");
const { sendError, v } = require("./http");

exports.proxySegment = async (req, res) => {
  return streamProxySegment(req, res, { isLive: false });
};

exports.proxyHttpStream = async (req, res) => {
  return proxyManifest(req, res, { proxyEndpoint: "/vod/proxy/segment", replaceTrack: true });
};

exports.getCategories = async (req, res, next) => {
  try {
    const data = await portalFetch(portalUrl({ type: "vod", action: "get_categories" }), {
      cacheKey: "vod:categories",
      ttl: CACHE_TTL.categories,
    });
    // filtered on the way out so the cache keeps the raw portal response
    res.status(200).json({ status: "success", data: stripAdultCategories(data.js) });
  } catch (err) {
    sendError(res, err);
  }
};

exports.getCategoriesByAlias = async (req, res, next) => {
  try {
    const alias = v.id(req.params.alias, "alias");
    const data = await portalFetch(
      portalUrl({ type: "vod", action: "get_genres_by_category_alias", cat_alias: alias }),
      { cacheKey: `vod:genres:${alias}`, ttl: CACHE_TTL.genres }
    );
    res.status(200).json({ status: "success", data: data.js });
  } catch (err) {
    sendError(res, err);
  }
};

exports.getCategoriesItem = async (req, res, next) => {
  if (req.query.movieId) return next();
  try {
    const id = v.id(req.params.id, "category id");
    const page = v.page(req.query.page);
    const data = await portalFetch(
      portalUrl({ type: "vod", action: "get_ordered_list", category: id, sortby: "added", genre: "*", p: page }),
      { cacheKey: `vod:list:${id}:${page}`, ttl: CACHE_TTL.listings }
    );
    res.status(200).json({ status: "success", data: data.js });
  } catch (err) {
    sendError(res, err);
  }
};

exports.getCategoriesItemSeasonsAndEpisodeLink = async (req, res, next) => {
  try {
    const total_items = Number(req.body?.total_items ?? 0);
    if (!Number.isInteger(total_items) || total_items < 0) throw Object.assign(new Error("Invalid total_items"), { status: 400 });
    const movieId = v.id(req.query.movieId, "movieId");
    const seasonId = v.id(req.query.seasonId, "seasonId");
    const episodeId = v.id(req.query.episodeId, "episodeId");
    let page = v.page(req.query.page);
    const pages = total_items > 0 ? Math.ceil(total_items / 14) : 0;
    if (req.query.sort === "name-asc" && pages > 0) {
      page = pages - page + 1;
    }
    const data = await portalFetch(
      portalUrl({
        type: "vod", action: "get_ordered_list",
        movie_id: movieId, season_id: seasonId, episode_id: episodeId, genre: "*", p: page,
      }),
      { cacheKey: `vod:episodes:${movieId}:${seasonId}:${episodeId}:${page}`, ttl: CACHE_TTL.listings }
    );
    res.status(200).json({ status: "success", data: data.js });
  } catch (err) {
    sendError(res, err);
  }
};

exports.getVodStreamLink = async (req, res, next) => {
  try {
    const episodeId = v.id(req.query.episodeId, "episodeId");
    const seriesNumber = v.id(req.query.seriesNumber ?? 0, "seriesNumber");
    const data = await portalFetch(
      portalUrl({ type: "vod", action: "create_link", cmd: `/media/file_${episodeId}.mpg`, series: seriesNumber })
    );
    const link = data?.js?.cmd;
    if (!link) {
      throw new Error("Stream link missing in portal response");
    }
    res.status(200).json({ status: "success", data: link });
  } catch (err) {
    sendError(res, err);
  }
};

exports.getVodBySearch = async (req, res, next) => {
  try {
    const q = v.text(req.query.q, "search term");
    const page = v.page(req.query.page);
    const data = await portalFetch(
      portalUrl({ type: "vod", action: "get_ordered_list", search: q, genre: "*", p: page, sortby: "added" }),
      { cacheKey: `vod:search:${q}:${page}`, ttl: CACHE_TTL.search }
    );
    res.status(200).json({ status: "success", data: data.js });
  } catch (err) {
    sendError(res, err);
  }
};
