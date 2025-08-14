const { ListPlatformMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class ListPlatformMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("listPlatformMetrics", "listplatformmetrics", req, res);
    this.dataName = "platformMetricses";
    this.crudType = "getList";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new ListPlatformMetricsManager(this._req, "rest");
  }
}

const listPlatformMetrics = async (req, res, next) => {
  const listPlatformMetricsRestController =
    new ListPlatformMetricsRestController(req, res);
  try {
    await listPlatformMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = listPlatformMetrics;
