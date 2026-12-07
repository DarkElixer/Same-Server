const express = require("express");
const router = express.Router();
const liveController = require("../controllers/liveController");

router.route("/play").post(liveController.getLiveStream);
router.route("/categories").post(liveController.getCategories);
router.route("/categories/:id").post(liveController.getCategoriesChannel);

router.route("/proxy/master.m3u8").get(liveController.proxyMasterPlaylist);
router.route("/proxy/track.m3u8").get(liveController.proxyTrackPlaylist);
router.route("/proxy/segment").get(liveController.proxySegment);

module.exports = router;
