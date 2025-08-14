module.exports = (headers) => {
  // PlatformMetrics Db Object Rest Api Router
  const platformMetricsMcpRouter = [];
  // getPlatformMetrics controller
  platformMetricsMcpRouter.push(require("./get-platformmetrics")(headers));
  // createPlatformMetrics controller
  platformMetricsMcpRouter.push(require("./create-platformmetrics")(headers));
  // updatePlatformMetrics controller
  platformMetricsMcpRouter.push(require("./update-platformmetrics")(headers));
  // deletePlatformMetrics controller
  platformMetricsMcpRouter.push(require("./delete-platformmetrics")(headers));
  // listPlatformMetrics controller
  platformMetricsMcpRouter.push(require("./list-platformmetrics")(headers));
  return platformMetricsMcpRouter;
};
