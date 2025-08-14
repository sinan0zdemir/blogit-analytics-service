const utils = require("./utils");

module.exports = {
  dbGetAuthormetrics: require("./dbGetAuthormetrics"),
  dbCreateAuthormetrics: require("./dbCreateAuthormetrics"),
  dbUpdateAuthormetrics: require("./dbUpdateAuthormetrics"),
  dbDeleteAuthormetrics: require("./dbDeleteAuthormetrics"),
  dbListAuthormetrics: require("./dbListAuthormetrics"),
  createAuthorMetrics: utils.createAuthorMetrics,
  getIdListOfAuthorMetricsByField: utils.getIdListOfAuthorMetricsByField,
  getAuthorMetricsById: utils.getAuthorMetricsById,
  getAuthorMetricsAggById: utils.getAuthorMetricsAggById,
  getAuthorMetricsListByQuery: utils.getAuthorMetricsListByQuery,
  getAuthorMetricsStatsByQuery: utils.getAuthorMetricsStatsByQuery,
  getAuthorMetricsByQuery: utils.getAuthorMetricsByQuery,
  updateAuthorMetricsById: utils.updateAuthorMetricsById,
  updateAuthorMetricsByIdList: utils.updateAuthorMetricsByIdList,
  updateAuthorMetricsByQuery: utils.updateAuthorMetricsByQuery,
  deleteAuthorMetricsById: utils.deleteAuthorMetricsById,
  deleteAuthorMetricsByQuery: utils.deleteAuthorMetricsByQuery,
  getAuthorMetricsByAuthorId: utils.getAuthorMetricsByAuthorId,
};
