const { CreateDomainMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class CreateDomainMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("createDomainMetrics", "createdomainmetrics", req, res);
    this.dataName = "domainMetrics";
    this.crudType = "create";
    this.status = 201;
    this.httpMethod = "POST";
  }

  createApiManager() {
    return new CreateDomainMetricsManager(this._req, "rest");
  }
}

const createDomainMetrics = async (req, res, next) => {
  const createDomainMetricsRestController =
    new CreateDomainMetricsRestController(req, res);
  try {
    await createDomainMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = createDomainMetrics;
