const utils = require("./utils");

module.exports = {
  dbGetDomainmetrics: require("./dbGetDomainmetrics"),
  dbCreateDomainmetrics: require("./dbCreateDomainmetrics"),
  dbUpdateDomainmetrics: require("./dbUpdateDomainmetrics"),
  dbDeleteDomainmetrics: require("./dbDeleteDomainmetrics"),
  dbListDomainmetrics: require("./dbListDomainmetrics"),
  createDomainMetrics: utils.createDomainMetrics,
  getIdListOfDomainMetricsByField: utils.getIdListOfDomainMetricsByField,
  getDomainMetricsById: utils.getDomainMetricsById,
  getDomainMetricsAggById: utils.getDomainMetricsAggById,
  getDomainMetricsListByQuery: utils.getDomainMetricsListByQuery,
  getDomainMetricsStatsByQuery: utils.getDomainMetricsStatsByQuery,
  getDomainMetricsByQuery: utils.getDomainMetricsByQuery,
  updateDomainMetricsById: utils.updateDomainMetricsById,
  updateDomainMetricsByIdList: utils.updateDomainMetricsByIdList,
  updateDomainMetricsByQuery: utils.updateDomainMetricsByQuery,
  deleteDomainMetricsById: utils.deleteDomainMetricsById,
  deleteDomainMetricsByQuery: utils.deleteDomainMetricsByQuery,
  getDomainMetricsByDomainId: utils.getDomainMetricsByDomainId,
};
