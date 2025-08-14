const { ListAuthorMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class ListAuthorMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("listAuthorMetrics", "listauthormetrics", req, res);
    this.dataName = "authorMetricses";
    this.crudType = "getList";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new ListAuthorMetricsManager(this._req, "rest");
  }
}

const listAuthorMetrics = async (req, res, next) => {
  const listAuthorMetricsRestController = new ListAuthorMetricsRestController(
    req,
    res,
  );
  try {
    await listAuthorMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = listAuthorMetrics;
