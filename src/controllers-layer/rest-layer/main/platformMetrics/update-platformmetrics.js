const { UpdatePlatformMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class UpdatePlatformMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("updatePlatformMetrics", "updateplatformmetrics", req, res);
    this.dataName = "platformMetrics";
    this.crudType = "update";
    this.status = 200;
    this.httpMethod = "PATCH";
  }

  createApiManager() {
    return new UpdatePlatformMetricsManager(this._req, "rest");
  }
}

const updatePlatformMetrics = async (req, res, next) => {
  const updatePlatformMetricsRestController =
    new UpdatePlatformMetricsRestController(req, res);
  try {
    await updatePlatformMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = updatePlatformMetrics;
