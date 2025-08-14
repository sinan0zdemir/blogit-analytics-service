const { ListDomainMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class ListDomainMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("listDomainMetrics", "listdomainmetrics", req, res);
    this.dataName = "domainMetricses";
    this.crudType = "getList";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new ListDomainMetricsManager(this._req, "rest");
  }
}

const listDomainMetrics = async (req, res, next) => {
  const listDomainMetricsRestController = new ListDomainMetricsRestController(
    req,
    res,
  );
  try {
    await listDomainMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = listDomainMetrics;
