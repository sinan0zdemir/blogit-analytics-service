const express = require("express");

// PlatformMetrics Db Object Rest Api Router
const platformMetricsRouter = express.Router();

// add PlatformMetrics controllers

// getPlatformMetrics controller
platformMetricsRouter.get(
  "/platformmetricses/:platformMetricsId",
  require("./get-platformmetrics"),
);
// createPlatformMetrics controller
platformMetricsRouter.post(
  "/platformmetricses",
  require("./create-platformmetrics"),
);
// updatePlatformMetrics controller
platformMetricsRouter.patch(
  "/platformmetricses/:platformMetricsId",
  require("./update-platformmetrics"),
);
// deletePlatformMetrics controller
platformMetricsRouter.delete(
  "/platformmetricses/:platformMetricsId",
  require("./delete-platformmetrics"),
);
// listPlatformMetrics controller
platformMetricsRouter.get(
  "/platformmetrics",
  require("./list-platformmetrics"),
);

module.exports = platformMetricsRouter;
