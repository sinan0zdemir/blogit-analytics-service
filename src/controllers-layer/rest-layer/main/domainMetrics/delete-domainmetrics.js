const { DeleteDomainMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class DeleteDomainMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("deleteDomainMetrics", "deletedomainmetrics", req, res);
    this.dataName = "domainMetrics";
    this.crudType = "delete";
    this.status = 200;
    this.httpMethod = "DELETE";
  }

  createApiManager() {
    return new DeleteDomainMetricsManager(this._req, "rest");
  }
}

const deleteDomainMetrics = async (req, res, next) => {
  const deleteDomainMetricsRestController =
    new DeleteDomainMetricsRestController(req, res);
  try {
    await deleteDomainMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = deleteDomainMetrics;
