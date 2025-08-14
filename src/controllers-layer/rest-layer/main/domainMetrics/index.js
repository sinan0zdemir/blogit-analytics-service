const express = require("express");

// DomainMetrics Db Object Rest Api Router
const domainMetricsRouter = express.Router();

// add DomainMetrics controllers

// getDomainMetrics controller
domainMetricsRouter.get(
  "/domainmetricses/:domainMetricsId",
  require("./get-domainmetrics"),
);
// createDomainMetrics controller
domainMetricsRouter.post("/domainmetricses", require("./create-domainmetrics"));
// updateDomainMetrics controller
domainMetricsRouter.patch(
  "/domainmetricses/:domainMetricsId",
  require("./update-domainmetrics"),
);
// deleteDomainMetrics controller
domainMetricsRouter.delete(
  "/domainmetricses/:domainMetricsId",
  require("./delete-domainmetrics"),
);
// listDomainMetrics controller
domainMetricsRouter.get("/domainmetrics", require("./list-domainmetrics"));

module.exports = domainMetricsRouter;
