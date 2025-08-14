const { CreateAuthorMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class CreateAuthorMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("createAuthorMetrics", "createauthormetrics", req, res);
    this.dataName = "authorMetrics";
    this.crudType = "create";
    this.status = 201;
    this.httpMethod = "POST";
  }

  createApiManager() {
    return new CreateAuthorMetricsManager(this._req, "rest");
  }
}

const createAuthorMetrics = async (req, res, next) => {
  const createAuthorMetricsRestController =
    new CreateAuthorMetricsRestController(req, res);
  try {
    await createAuthorMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = createAuthorMetrics;
