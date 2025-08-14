const { GetDomainMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class GetDomainMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("getDomainMetrics", "getdomainmetrics", req, res);
    this.dataName = "domainMetrics";
    this.crudType = "get";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new GetDomainMetricsManager(this._req, "rest");
  }
}

const getDomainMetrics = async (req, res, next) => {
  const getDomainMetricsRestController = new GetDomainMetricsRestController(
    req,
    res,
  );
  try {
    await getDomainMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = getDomainMetrics;
