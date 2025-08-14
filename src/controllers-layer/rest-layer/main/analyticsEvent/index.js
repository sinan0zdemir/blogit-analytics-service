const express = require("express");

// AnalyticsEvent Db Object Rest Api Router
const analyticsEventRouter = express.Router();

// add AnalyticsEvent controllers

// getAnalyticsEvent controller
analyticsEventRouter.get(
  "/analyticsevents/:analyticsEventId",
  require("./get-analyticsevent"),
);
// createAnalyticsEvent controller
analyticsEventRouter.post(
  "/analyticsevents",
  require("./create-analyticsevent"),
);
// updateAnalyticsEvent controller
analyticsEventRouter.patch(
  "/analyticsevents/:analyticsEventId",
  require("./update-analyticsevent"),
);
// deleteAnalyticsEvent controller
analyticsEventRouter.delete(
  "/analyticsevents/:analyticsEventId",
  require("./delete-analyticsevent"),
);
// listAnalyticsEvents controller
analyticsEventRouter.get("/analyticsevents", require("./list-analyticsevents"));

module.exports = analyticsEventRouter;
