const { UpdateDomainMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class UpdateDomainMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("updateDomainMetrics", "updatedomainmetrics", req, res);
    this.dataName = "domainMetrics";
    this.crudType = "update";
    this.status = 200;
    this.httpMethod = "PATCH";
  }

  createApiManager() {
    return new UpdateDomainMetricsManager(this._req, "rest");
  }
}

const updateDomainMetrics = async (req, res, next) => {
  const updateDomainMetricsRestController =
    new UpdateDomainMetricsRestController(req, res);
  try {
    await updateDomainMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = updateDomainMetrics;
