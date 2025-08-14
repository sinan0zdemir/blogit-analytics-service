const { HttpServerError, HttpError, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");

const AnalyticsServiceManager = require("../../service-manager/AnalyticsServiceManager");

/* Base Class For the Crud Routes Of DbObject AuthorMetrics */
class AuthorMetricsManager extends AnalyticsServiceManager {
  constructor(request, options) {
    super(request, options);
    this.objectName = "authorMetrics";
    this.modelName = "AuthorMetrics";
  }

  toJSON() {
    const jsonObj = super.toJSON();

    return jsonObj;
  }
}

module.exports = AuthorMetricsManager;
