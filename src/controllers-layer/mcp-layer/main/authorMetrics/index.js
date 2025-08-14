module.exports = (headers) => {
  // AuthorMetrics Db Object Rest Api Router
  const authorMetricsMcpRouter = [];
  // getAuthorMetrics controller
  authorMetricsMcpRouter.push(require("./get-authormetrics")(headers));
  // createAuthorMetrics controller
  authorMetricsMcpRouter.push(require("./create-authormetrics")(headers));
  // updateAuthorMetrics controller
  authorMetricsMcpRouter.push(require("./update-authormetrics")(headers));
  // deleteAuthorMetrics controller
  authorMetricsMcpRouter.push(require("./delete-authormetrics")(headers));
  // listAuthorMetrics controller
  authorMetricsMcpRouter.push(require("./list-authormetrics")(headers));
  return authorMetricsMcpRouter;
};
