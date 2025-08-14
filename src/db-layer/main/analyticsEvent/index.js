const utils = require("./utils");

module.exports = {
  dbGetAnalyticsevent: require("./dbGetAnalyticsevent"),
  dbCreateAnalyticsevent: require("./dbCreateAnalyticsevent"),
  dbUpdateAnalyticsevent: require("./dbUpdateAnalyticsevent"),
  dbDeleteAnalyticsevent: require("./dbDeleteAnalyticsevent"),
  dbListAnalyticsevents: require("./dbListAnalyticsevents"),
  createAnalyticsEvent: utils.createAnalyticsEvent,
  getIdListOfAnalyticsEventByField: utils.getIdListOfAnalyticsEventByField,
  getAnalyticsEventById: utils.getAnalyticsEventById,
  getAnalyticsEventAggById: utils.getAnalyticsEventAggById,
  getAnalyticsEventListByQuery: utils.getAnalyticsEventListByQuery,
  getAnalyticsEventStatsByQuery: utils.getAnalyticsEventStatsByQuery,
  getAnalyticsEventByQuery: utils.getAnalyticsEventByQuery,
  updateAnalyticsEventById: utils.updateAnalyticsEventById,
  updateAnalyticsEventByIdList: utils.updateAnalyticsEventByIdList,
  updateAnalyticsEventByQuery: utils.updateAnalyticsEventByQuery,
  deleteAnalyticsEventById: utils.deleteAnalyticsEventById,
  deleteAnalyticsEventByQuery: utils.deleteAnalyticsEventByQuery,
  getAnalyticsEventByEntityId: utils.getAnalyticsEventByEntityId,
};
