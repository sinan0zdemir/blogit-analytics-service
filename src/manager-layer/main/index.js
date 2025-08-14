module.exports = {
  // main Database Crud Object Routes Manager Layer Classes
  // AnalyticsEvent Db Object
  GetAnalyticsEventManager: require("./analyticsEvent/get-analyticsevent"),
  CreateAnalyticsEventManager: require("./analyticsEvent/create-analyticsevent"),
  UpdateAnalyticsEventManager: require("./analyticsEvent/update-analyticsevent"),
  DeleteAnalyticsEventManager: require("./analyticsEvent/delete-analyticsevent"),
  ListAnalyticsEventsManager: require("./analyticsEvent/list-analyticsevents"),
  // ArticleMetrics Db Object
  GetArticleMetricsManager: require("./articleMetrics/get-articlemetrics"),
  CreateArticleMetricsManager: require("./articleMetrics/create-articlemetrics"),
  UpdateArticleMetricsManager: require("./articleMetrics/update-articlemetrics"),
  DeleteArticleMetricsManager: require("./articleMetrics/delete-articlemetrics"),
  ListArticleMetricsManager: require("./articleMetrics/list-articlemetrics"),
  // AuthorMetrics Db Object
  GetAuthorMetricsManager: require("./authorMetrics/get-authormetrics"),
  CreateAuthorMetricsManager: require("./authorMetrics/create-authormetrics"),
  UpdateAuthorMetricsManager: require("./authorMetrics/update-authormetrics"),
  DeleteAuthorMetricsManager: require("./authorMetrics/delete-authormetrics"),
  ListAuthorMetricsManager: require("./authorMetrics/list-authormetrics"),
  // DomainMetrics Db Object
  GetDomainMetricsManager: require("./domainMetrics/get-domainmetrics"),
  CreateDomainMetricsManager: require("./domainMetrics/create-domainmetrics"),
  UpdateDomainMetricsManager: require("./domainMetrics/update-domainmetrics"),
  DeleteDomainMetricsManager: require("./domainMetrics/delete-domainmetrics"),
  ListDomainMetricsManager: require("./domainMetrics/list-domainmetrics"),
  // PlatformMetrics Db Object
  GetPlatformMetricsManager: require("./platformMetrics/get-platformmetrics"),
  CreatePlatformMetricsManager: require("./platformMetrics/create-platformmetrics"),
  UpdatePlatformMetricsManager: require("./platformMetrics/update-platformmetrics"),
  DeletePlatformMetricsManager: require("./platformMetrics/delete-platformmetrics"),
  ListPlatformMetricsManager: require("./platformMetrics/list-platformmetrics"),
};
