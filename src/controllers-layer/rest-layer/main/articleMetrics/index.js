const express = require("express");

// ArticleMetrics Db Object Rest Api Router
const articleMetricsRouter = express.Router();

// add ArticleMetrics controllers

// getArticleMetrics controller
articleMetricsRouter.get(
  "/articlemetricses/:articleMetricsId",
  require("./get-articlemetrics"),
);
// createArticleMetrics controller
articleMetricsRouter.post(
  "/articlemetricses",
  require("./create-articlemetrics"),
);
// updateArticleMetrics controller
articleMetricsRouter.patch(
  "/articlemetricses/:articleMetricsId",
  require("./update-articlemetrics"),
);
// deleteArticleMetrics controller
articleMetricsRouter.delete(
  "/articlemetricses/:articleMetricsId",
  require("./delete-articlemetrics"),
);
// listArticleMetrics controller
articleMetricsRouter.get("/articlemetrics", require("./list-articlemetrics"));

module.exports = articleMetricsRouter;
