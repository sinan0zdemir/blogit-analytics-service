const { UpdateAuthorMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class UpdateAuthorMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("updateAuthorMetrics", "updateauthormetrics", req, res);
    this.dataName = "authorMetrics";
    this.crudType = "update";
    this.status = 200;
    this.httpMethod = "PATCH";
  }

  createApiManager() {
    return new UpdateAuthorMetricsManager(this._req, "rest");
  }
}

const updateAuthorMetrics = async (req, res, next) => {
  const updateAuthorMetricsRestController =
    new UpdateAuthorMetricsRestController(req, res);
  try {
    await updateAuthorMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = updateAuthorMetrics;
