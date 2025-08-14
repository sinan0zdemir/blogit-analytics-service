const express = require("express");

// AuthorMetrics Db Object Rest Api Router
const authorMetricsRouter = express.Router();

// add AuthorMetrics controllers

// getAuthorMetrics controller
authorMetricsRouter.get(
  "/authormetricses/:authorMetricsId",
  require("./get-authormetrics"),
);
// createAuthorMetrics controller
authorMetricsRouter.post("/authormetricses", require("./create-authormetrics"));
// updateAuthorMetrics controller
authorMetricsRouter.patch(
  "/authormetricses/:authorMetricsId",
  require("./update-authormetrics"),
);
// deleteAuthorMetrics controller
authorMetricsRouter.delete(
  "/authormetricses/:authorMetricsId",
  require("./delete-authormetrics"),
);
// listAuthorMetrics controller
authorMetricsRouter.get("/authormetrics", require("./list-authormetrics"));

module.exports = authorMetricsRouter;
