const { QueryCache, QueryCacheInvalidator } = require("common");

const { Op } = require("sequelize");

class AnalyticsEventQueryCache extends QueryCache {
  constructor(input, wClause) {
    super("analyticsEvent", [], Op.and, Op.eq, input, wClause);
  }
}
class AnalyticsEventQueryCacheInvalidator extends QueryCacheInvalidator {
  constructor() {
    super("analyticsEvent", []);
  }
}

module.exports = {
  AnalyticsEventQueryCache,
  AnalyticsEventQueryCacheInvalidator,
};
