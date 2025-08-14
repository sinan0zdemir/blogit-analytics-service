const analyticsEventFunctions = require("./analyticsEvent");
const articleMetricsFunctions = require("./articleMetrics");
const authorMetricsFunctions = require("./authorMetrics");
const domainMetricsFunctions = require("./domainMetrics");
const platformMetricsFunctions = require("./platformMetrics");

module.exports = {
  // main Database
  // AnalyticsEvent Db Object
  dbGetAnalyticsevent: analyticsEventFunctions.dbGetAnalyticsevent,
  dbCreateAnalyticsevent: analyticsEventFunctions.dbCreateAnalyticsevent,
  dbUpdateAnalyticsevent: analyticsEventFunctions.dbUpdateAnalyticsevent,
  dbDeleteAnalyticsevent: analyticsEventFunctions.dbDeleteAnalyticsevent,
  dbListAnalyticsevents: analyticsEventFunctions.dbListAnalyticsevents,
  createAnalyticsEvent: analyticsEventFunctions.createAnalyticsEvent,
  getIdListOfAnalyticsEventByField:
    analyticsEventFunctions.getIdListOfAnalyticsEventByField,
  getAnalyticsEventById: analyticsEventFunctions.getAnalyticsEventById,
  getAnalyticsEventAggById: analyticsEventFunctions.getAnalyticsEventAggById,
  getAnalyticsEventListByQuery:
    analyticsEventFunctions.getAnalyticsEventListByQuery,
  getAnalyticsEventStatsByQuery:
    analyticsEventFunctions.getAnalyticsEventStatsByQuery,
  getAnalyticsEventByQuery: analyticsEventFunctions.getAnalyticsEventByQuery,
  updateAnalyticsEventById: analyticsEventFunctions.updateAnalyticsEventById,
  updateAnalyticsEventByIdList:
    analyticsEventFunctions.updateAnalyticsEventByIdList,
  updateAnalyticsEventByQuery:
    analyticsEventFunctions.updateAnalyticsEventByQuery,
  deleteAnalyticsEventById: analyticsEventFunctions.deleteAnalyticsEventById,
  deleteAnalyticsEventByQuery:
    analyticsEventFunctions.deleteAnalyticsEventByQuery,
  getAnalyticsEventByEntityId:
    analyticsEventFunctions.getAnalyticsEventByEntityId,
  // ArticleMetrics Db Object
  dbGetArticlemetrics: articleMetricsFunctions.dbGetArticlemetrics,
  dbCreateArticlemetrics: articleMetricsFunctions.dbCreateArticlemetrics,
  dbUpdateArticlemetrics: articleMetricsFunctions.dbUpdateArticlemetrics,
  dbDeleteArticlemetrics: articleMetricsFunctions.dbDeleteArticlemetrics,
  dbListArticlemetrics: articleMetricsFunctions.dbListArticlemetrics,
  createArticleMetrics: articleMetricsFunctions.createArticleMetrics,
  getIdListOfArticleMetricsByField:
    articleMetricsFunctions.getIdListOfArticleMetricsByField,
  getArticleMetricsById: articleMetricsFunctions.getArticleMetricsById,
  getArticleMetricsAggById: articleMetricsFunctions.getArticleMetricsAggById,
  getArticleMetricsListByQuery:
    articleMetricsFunctions.getArticleMetricsListByQuery,
  getArticleMetricsStatsByQuery:
    articleMetricsFunctions.getArticleMetricsStatsByQuery,
  getArticleMetricsByQuery: articleMetricsFunctions.getArticleMetricsByQuery,
  updateArticleMetricsById: articleMetricsFunctions.updateArticleMetricsById,
  updateArticleMetricsByIdList:
    articleMetricsFunctions.updateArticleMetricsByIdList,
  updateArticleMetricsByQuery:
    articleMetricsFunctions.updateArticleMetricsByQuery,
  deleteArticleMetricsById: articleMetricsFunctions.deleteArticleMetricsById,
  deleteArticleMetricsByQuery:
    articleMetricsFunctions.deleteArticleMetricsByQuery,
  getArticleMetricsByArticleId:
    articleMetricsFunctions.getArticleMetricsByArticleId,
  // AuthorMetrics Db Object
  dbGetAuthormetrics: authorMetricsFunctions.dbGetAuthormetrics,
  dbCreateAuthormetrics: authorMetricsFunctions.dbCreateAuthormetrics,
  dbUpdateAuthormetrics: authorMetricsFunctions.dbUpdateAuthormetrics,
  dbDeleteAuthormetrics: authorMetricsFunctions.dbDeleteAuthormetrics,
  dbListAuthormetrics: authorMetricsFunctions.dbListAuthormetrics,
  createAuthorMetrics: authorMetricsFunctions.createAuthorMetrics,
  getIdListOfAuthorMetricsByField:
    authorMetricsFunctions.getIdListOfAuthorMetricsByField,
  getAuthorMetricsById: authorMetricsFunctions.getAuthorMetricsById,
  getAuthorMetricsAggById: authorMetricsFunctions.getAuthorMetricsAggById,
  getAuthorMetricsListByQuery:
    authorMetricsFunctions.getAuthorMetricsListByQuery,
  getAuthorMetricsStatsByQuery:
    authorMetricsFunctions.getAuthorMetricsStatsByQuery,
  getAuthorMetricsByQuery: authorMetricsFunctions.getAuthorMetricsByQuery,
  updateAuthorMetricsById: authorMetricsFunctions.updateAuthorMetricsById,
  updateAuthorMetricsByIdList:
    authorMetricsFunctions.updateAuthorMetricsByIdList,
  updateAuthorMetricsByQuery: authorMetricsFunctions.updateAuthorMetricsByQuery,
  deleteAuthorMetricsById: authorMetricsFunctions.deleteAuthorMetricsById,
  deleteAuthorMetricsByQuery: authorMetricsFunctions.deleteAuthorMetricsByQuery,
  getAuthorMetricsByAuthorId: authorMetricsFunctions.getAuthorMetricsByAuthorId,
  // DomainMetrics Db Object
  dbGetDomainmetrics: domainMetricsFunctions.dbGetDomainmetrics,
  dbCreateDomainmetrics: domainMetricsFunctions.dbCreateDomainmetrics,
  dbUpdateDomainmetrics: domainMetricsFunctions.dbUpdateDomainmetrics,
  dbDeleteDomainmetrics: domainMetricsFunctions.dbDeleteDomainmetrics,
  dbListDomainmetrics: domainMetricsFunctions.dbListDomainmetrics,
  createDomainMetrics: domainMetricsFunctions.createDomainMetrics,
  getIdListOfDomainMetricsByField:
    domainMetricsFunctions.getIdListOfDomainMetricsByField,
  getDomainMetricsById: domainMetricsFunctions.getDomainMetricsById,
  getDomainMetricsAggById: domainMetricsFunctions.getDomainMetricsAggById,
  getDomainMetricsListByQuery:
    domainMetricsFunctions.getDomainMetricsListByQuery,
  getDomainMetricsStatsByQuery:
    domainMetricsFunctions.getDomainMetricsStatsByQuery,
  getDomainMetricsByQuery: domainMetricsFunctions.getDomainMetricsByQuery,
  updateDomainMetricsById: domainMetricsFunctions.updateDomainMetricsById,
  updateDomainMetricsByIdList:
    domainMetricsFunctions.updateDomainMetricsByIdList,
  updateDomainMetricsByQuery: domainMetricsFunctions.updateDomainMetricsByQuery,
  deleteDomainMetricsById: domainMetricsFunctions.deleteDomainMetricsById,
  deleteDomainMetricsByQuery: domainMetricsFunctions.deleteDomainMetricsByQuery,
  getDomainMetricsByDomainId: domainMetricsFunctions.getDomainMetricsByDomainId,
  // PlatformMetrics Db Object
  dbGetPlatformmetrics: platformMetricsFunctions.dbGetPlatformmetrics,
  dbCreatePlatformmetrics: platformMetricsFunctions.dbCreatePlatformmetrics,
  dbUpdatePlatformmetrics: platformMetricsFunctions.dbUpdatePlatformmetrics,
  dbDeletePlatformmetrics: platformMetricsFunctions.dbDeletePlatformmetrics,
  dbListPlatformmetrics: platformMetricsFunctions.dbListPlatformmetrics,
  createPlatformMetrics: platformMetricsFunctions.createPlatformMetrics,
  getIdListOfPlatformMetricsByField:
    platformMetricsFunctions.getIdListOfPlatformMetricsByField,
  getPlatformMetricsById: platformMetricsFunctions.getPlatformMetricsById,
  getPlatformMetricsAggById: platformMetricsFunctions.getPlatformMetricsAggById,
  getPlatformMetricsListByQuery:
    platformMetricsFunctions.getPlatformMetricsListByQuery,
  getPlatformMetricsStatsByQuery:
    platformMetricsFunctions.getPlatformMetricsStatsByQuery,
  getPlatformMetricsByQuery: platformMetricsFunctions.getPlatformMetricsByQuery,
  updatePlatformMetricsById: platformMetricsFunctions.updatePlatformMetricsById,
  updatePlatformMetricsByIdList:
    platformMetricsFunctions.updatePlatformMetricsByIdList,
  updatePlatformMetricsByQuery:
    platformMetricsFunctions.updatePlatformMetricsByQuery,
  deletePlatformMetricsById: platformMetricsFunctions.deletePlatformMetricsById,
  deletePlatformMetricsByQuery:
    platformMetricsFunctions.deletePlatformMetricsByQuery,
};
