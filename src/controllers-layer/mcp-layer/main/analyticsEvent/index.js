module.exports = (headers) => {
  // AnalyticsEvent Db Object Rest Api Router
  const analyticsEventMcpRouter = [];
  // getAnalyticsEvent controller
  analyticsEventMcpRouter.push(require("./get-analyticsevent")(headers));
  // createAnalyticsEvent controller
  analyticsEventMcpRouter.push(require("./create-analyticsevent")(headers));
  // updateAnalyticsEvent controller
  analyticsEventMcpRouter.push(require("./update-analyticsevent")(headers));
  // deleteAnalyticsEvent controller
  analyticsEventMcpRouter.push(require("./delete-analyticsevent")(headers));
  // listAnalyticsEvents controller
  analyticsEventMcpRouter.push(require("./list-analyticsevents")(headers));
  return analyticsEventMcpRouter;
};
