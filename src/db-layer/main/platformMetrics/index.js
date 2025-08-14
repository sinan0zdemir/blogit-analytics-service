const utils = require("./utils");

module.exports = {
  dbGetPlatformmetrics: require("./dbGetPlatformmetrics"),
  dbCreatePlatformmetrics: require("./dbCreatePlatformmetrics"),
  dbUpdatePlatformmetrics: require("./dbUpdatePlatformmetrics"),
  dbDeletePlatformmetrics: require("./dbDeletePlatformmetrics"),
  dbListPlatformmetrics: require("./dbListPlatformmetrics"),
  createPlatformMetrics: utils.createPlatformMetrics,
  getIdListOfPlatformMetricsByField: utils.getIdListOfPlatformMetricsByField,
  getPlatformMetricsById: utils.getPlatformMetricsById,
  getPlatformMetricsAggById: utils.getPlatformMetricsAggById,
  getPlatformMetricsListByQuery: utils.getPlatformMetricsListByQuery,
  getPlatformMetricsStatsByQuery: utils.getPlatformMetricsStatsByQuery,
  getPlatformMetricsByQuery: utils.getPlatformMetricsByQuery,
  updatePlatformMetricsById: utils.updatePlatformMetricsById,
  updatePlatformMetricsByIdList: utils.updatePlatformMetricsByIdList,
  updatePlatformMetricsByQuery: utils.updatePlatformMetricsByQuery,
  deletePlatformMetricsById: utils.deletePlatformMetricsById,
  deletePlatformMetricsByQuery: utils.deletePlatformMetricsByQuery,
};
