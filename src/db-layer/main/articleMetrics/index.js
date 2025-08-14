const utils = require("./utils");

module.exports = {
  dbGetArticlemetrics: require("./dbGetArticlemetrics"),
  dbCreateArticlemetrics: require("./dbCreateArticlemetrics"),
  dbUpdateArticlemetrics: require("./dbUpdateArticlemetrics"),
  dbDeleteArticlemetrics: require("./dbDeleteArticlemetrics"),
  dbListArticlemetrics: require("./dbListArticlemetrics"),
  createArticleMetrics: utils.createArticleMetrics,
  getIdListOfArticleMetricsByField: utils.getIdListOfArticleMetricsByField,
  getArticleMetricsById: utils.getArticleMetricsById,
  getArticleMetricsAggById: utils.getArticleMetricsAggById,
  getArticleMetricsListByQuery: utils.getArticleMetricsListByQuery,
  getArticleMetricsStatsByQuery: utils.getArticleMetricsStatsByQuery,
  getArticleMetricsByQuery: utils.getArticleMetricsByQuery,
  updateArticleMetricsById: utils.updateArticleMetricsById,
  updateArticleMetricsByIdList: utils.updateArticleMetricsByIdList,
  updateArticleMetricsByQuery: utils.updateArticleMetricsByQuery,
  deleteArticleMetricsById: utils.deleteArticleMetricsById,
  deleteArticleMetricsByQuery: utils.deleteArticleMetricsByQuery,
  getArticleMetricsByArticleId: utils.getArticleMetricsByArticleId,
};
