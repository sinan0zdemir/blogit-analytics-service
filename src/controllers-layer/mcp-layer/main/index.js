module.exports = (headers) => {
  // main Database Crud Object Mcp Api Routers
  return {
    analyticsEventMcpRouter: require("./analyticsEvent")(headers),
    articleMetricsMcpRouter: require("./articleMetrics")(headers),
    authorMetricsMcpRouter: require("./authorMetrics")(headers),
    domainMetricsMcpRouter: require("./domainMetrics")(headers),
    platformMetricsMcpRouter: require("./platformMetrics")(headers),
  };
};
