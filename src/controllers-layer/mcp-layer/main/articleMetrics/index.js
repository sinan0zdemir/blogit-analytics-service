module.exports = (headers) => {
  // ArticleMetrics Db Object Rest Api Router
  const articleMetricsMcpRouter = [];
  // getArticleMetrics controller
  articleMetricsMcpRouter.push(require("./get-articlemetrics")(headers));
  // createArticleMetrics controller
  articleMetricsMcpRouter.push(require("./create-articlemetrics")(headers));
  // updateArticleMetrics controller
  articleMetricsMcpRouter.push(require("./update-articlemetrics")(headers));
  // deleteArticleMetrics controller
  articleMetricsMcpRouter.push(require("./delete-articlemetrics")(headers));
  // listArticleMetrics controller
  articleMetricsMcpRouter.push(require("./list-articlemetrics")(headers));
  return articleMetricsMcpRouter;
};
