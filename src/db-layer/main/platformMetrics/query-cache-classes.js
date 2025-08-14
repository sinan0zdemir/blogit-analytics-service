const { QueryCache, QueryCacheInvalidator } = require("common");

const { Op } = require("sequelize");

class PlatformMetricsQueryCache extends QueryCache {
  constructor(input, wClause) {
    super("platformMetrics", [], Op.and, Op.eq, input, wClause);
  }
}
class PlatformMetricsQueryCacheInvalidator extends QueryCacheInvalidator {
  constructor() {
    super("platformMetrics", []);
  }
}

module.exports = {
  PlatformMetricsQueryCache,
  PlatformMetricsQueryCacheInvalidator,
};
