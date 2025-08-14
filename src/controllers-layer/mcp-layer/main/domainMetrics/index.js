module.exports = (headers) => {
  // DomainMetrics Db Object Rest Api Router
  const domainMetricsMcpRouter = [];
  // getDomainMetrics controller
  domainMetricsMcpRouter.push(require("./get-domainmetrics")(headers));
  // createDomainMetrics controller
  domainMetricsMcpRouter.push(require("./create-domainmetrics")(headers));
  // updateDomainMetrics controller
  domainMetricsMcpRouter.push(require("./update-domainmetrics")(headers));
  // deleteDomainMetrics controller
  domainMetricsMcpRouter.push(require("./delete-domainmetrics")(headers));
  // listDomainMetrics controller
  domainMetricsMcpRouter.push(require("./list-domainmetrics")(headers));
  return domainMetricsMcpRouter;
};
