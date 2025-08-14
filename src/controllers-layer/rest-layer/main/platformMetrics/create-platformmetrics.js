const { CreatePlatformMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class CreatePlatformMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("createPlatformMetrics", "createplatformmetrics", req, res);
    this.dataName = "platformMetrics";
    this.crudType = "create";
    this.status = 201;
    this.httpMethod = "POST";
  }

  createApiManager() {
    return new CreatePlatformMetricsManager(this._req, "rest");
  }
}

const createPlatformMetrics = async (req, res, next) => {
  const createPlatformMetricsRestController =
    new CreatePlatformMetricsRestController(req, res);
  try {
    await createPlatformMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = createPlatformMetrics;
