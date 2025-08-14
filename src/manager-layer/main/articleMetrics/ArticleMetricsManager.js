const { HttpServerError, HttpError, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");

const AnalyticsServiceManager = require("../../service-manager/AnalyticsServiceManager");

/* Base Class For the Crud Routes Of DbObject ArticleMetrics */
class ArticleMetricsManager extends AnalyticsServiceManager {
  constructor(request, options) {
    super(request, options);
    this.objectName = "articleMetrics";
    this.modelName = "ArticleMetrics";
  }

  toJSON() {
    const jsonObj = super.toJSON();

    return jsonObj;
  }
}

module.exports = ArticleMetricsManager;
