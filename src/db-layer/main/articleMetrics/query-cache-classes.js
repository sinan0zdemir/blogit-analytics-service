const { QueryCache, QueryCacheInvalidator } = require("common");

const { Op } = require("sequelize");

class ArticleMetricsQueryCache extends QueryCache {
  constructor(input, wClause) {
    super("articleMetrics", [], Op.and, Op.eq, input, wClause);
  }
}
class ArticleMetricsQueryCacheInvalidator extends QueryCacheInvalidator {
  constructor() {
    super("articleMetrics", []);
  }
}

module.exports = {
  ArticleMetricsQueryCache,
  ArticleMetricsQueryCacheInvalidator,
};
