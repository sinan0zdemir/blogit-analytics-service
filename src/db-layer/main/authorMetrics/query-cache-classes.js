const { QueryCache, QueryCacheInvalidator } = require("common");

const { Op } = require("sequelize");

class AuthorMetricsQueryCache extends QueryCache {
  constructor(input, wClause) {
    super("authorMetrics", [], Op.and, Op.eq, input, wClause);
  }
}
class AuthorMetricsQueryCacheInvalidator extends QueryCacheInvalidator {
  constructor() {
    super("authorMetrics", []);
  }
}

module.exports = {
  AuthorMetricsQueryCache,
  AuthorMetricsQueryCacheInvalidator,
};
