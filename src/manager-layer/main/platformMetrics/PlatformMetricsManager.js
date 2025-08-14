const { HttpServerError, HttpError, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");

const AnalyticsServiceManager = require("../../service-manager/AnalyticsServiceManager");

/* Base Class For the Crud Routes Of DbObject PlatformMetrics */
class PlatformMetricsManager extends AnalyticsServiceManager {
  constructor(request, options) {
    super(request, options);
    this.objectName = "platformMetrics";
    this.modelName = "PlatformMetrics";
  }

  toJSON() {
    const jsonObj = super.toJSON();

    return jsonObj;
  }
}

module.exports = PlatformMetricsManager;
