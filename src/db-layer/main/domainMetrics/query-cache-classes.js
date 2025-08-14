const { QueryCache, QueryCacheInvalidator } = require("common");

const { Op } = require("sequelize");

class DomainMetricsQueryCache extends QueryCache {
  constructor(input, wClause) {
    super("domainMetrics", [], Op.and, Op.eq, input, wClause);
  }
}
class DomainMetricsQueryCacheInvalidator extends QueryCacheInvalidator {
  constructor() {
    super("domainMetrics", []);
  }
}

module.exports = {
  DomainMetricsQueryCache,
  DomainMetricsQueryCacheInvalidator,
};
