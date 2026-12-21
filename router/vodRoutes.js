const express = require("express");
const router = express.Router();
const vodController = require("../controllers/vodController");
const { getSeasonMetadata, getTitleMetadata } = require("../services/tmdb");

router.post("/title-metadata", getTitleMetadata);
router.post("/season-metadata", getSeasonMetadata);
router.post("/episode-fallback", require("../services/episodeFallback").getEpisodeFallback);

router.route("/play").post(vodController.getVodStreamLink);
router.route("/categories").post(vodController.getCategories);
router
  .route("/categories/:id")
  .post(
    vodController.getCategoriesItem,
    vodController.getCategoriesItemSeasonsAndEpisodeLink
  );
router.route("/search").post(vodController.getVodBySearch);

router.route("/proxy/master.m3u8").get(vodController.proxyHttpStream);
router.route("/proxy/segment").get(vodController.proxySegment);
module.exports = router;
