const { GetPlatformMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class GetPlatformMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("getPlatformMetrics", "getplatformmetrics", req, res);
    this.dataName = "platformMetrics";
    this.crudType = "get";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new GetPlatformMetricsManager(this._req, "rest");
  }
}

const getPlatformMetrics = async (req, res, next) => {
  const getPlatformMetricsRestController = new GetPlatformMetricsRestController(
    req,
    res,
  );
  try {
    await getPlatformMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = getPlatformMetrics;
