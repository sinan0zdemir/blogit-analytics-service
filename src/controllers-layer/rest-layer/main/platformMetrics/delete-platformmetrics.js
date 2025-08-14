const { DeletePlatformMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class DeletePlatformMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("deletePlatformMetrics", "deleteplatformmetrics", req, res);
    this.dataName = "platformMetrics";
    this.crudType = "delete";
    this.status = 200;
    this.httpMethod = "DELETE";
  }

  createApiManager() {
    return new DeletePlatformMetricsManager(this._req, "rest");
  }
}

const deletePlatformMetrics = async (req, res, next) => {
  const deletePlatformMetricsRestController =
    new DeletePlatformMetricsRestController(req, res);
  try {
    await deletePlatformMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = deletePlatformMetrics;
