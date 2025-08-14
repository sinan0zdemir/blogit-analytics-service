module.exports = {
  AnalyticsServiceManager: require("./service-manager/AnalyticsServiceManager"),
  // main Database Crud Object Routes Manager Layer Classes
  // AnalyticsEvent Db Object
  GetAnalyticsEventManager: require("./main/analyticsEvent/get-analyticsevent"),
  CreateAnalyticsEventManager: require("./main/analyticsEvent/create-analyticsevent"),
  UpdateAnalyticsEventManager: require("./main/analyticsEvent/update-analyticsevent"),
  DeleteAnalyticsEventManager: require("./main/analyticsEvent/delete-analyticsevent"),
  ListAnalyticsEventsManager: require("./main/analyticsEvent/list-analyticsevents"),
  // ArticleMetrics Db Object
  GetArticleMetricsManager: require("./main/articleMetrics/get-articlemetrics"),
  CreateArticleMetricsManager: require("./main/articleMetrics/create-articlemetrics"),
  UpdateArticleMetricsManager: require("./main/articleMetrics/update-articlemetrics"),
  DeleteArticleMetricsManager: require("./main/articleMetrics/delete-articlemetrics"),
  ListArticleMetricsManager: require("./main/articleMetrics/list-articlemetrics"),
  // AuthorMetrics Db Object
  GetAuthorMetricsManager: require("./main/authorMetrics/get-authormetrics"),
  CreateAuthorMetricsManager: require("./main/authorMetrics/create-authormetrics"),
  UpdateAuthorMetricsManager: require("./main/authorMetrics/update-authormetrics"),
  DeleteAuthorMetricsManager: require("./main/authorMetrics/delete-authormetrics"),
  ListAuthorMetricsManager: require("./main/authorMetrics/list-authormetrics"),
  // DomainMetrics Db Object
  GetDomainMetricsManager: require("./main/domainMetrics/get-domainmetrics"),
  CreateDomainMetricsManager: require("./main/domainMetrics/create-domainmetrics"),
  UpdateDomainMetricsManager: require("./main/domainMetrics/update-domainmetrics"),
  DeleteDomainMetricsManager: require("./main/domainMetrics/delete-domainmetrics"),
  ListDomainMetricsManager: require("./main/domainMetrics/list-domainmetrics"),
  // PlatformMetrics Db Object
  GetPlatformMetricsManager: require("./main/platformMetrics/get-platformmetrics"),
  CreatePlatformMetricsManager: require("./main/platformMetrics/create-platformmetrics"),
  UpdatePlatformMetricsManager: require("./main/platformMetrics/update-platformmetrics"),
  DeletePlatformMetricsManager: require("./main/platformMetrics/delete-platformmetrics"),
  ListPlatformMetricsManager: require("./main/platformMetrics/list-platformmetrics"),
};
