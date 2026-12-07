// Builds stalker-portal API URLs; values are encoded so user input cannot add or alter parameters.
function portalUrl(params) {
  const qs = new URLSearchParams({ ...params, JsHttpRequest: "1-xml" });
  return `http://${process.env.portal}/stalker_portal/server/load.php?${qs}`;
}

module.exports = { portalUrl };
