const { DeleteAuthorMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class DeleteAuthorMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("deleteAuthorMetrics", "deleteauthormetrics", req, res);
    this.dataName = "authorMetrics";
    this.crudType = "delete";
    this.status = 200;
    this.httpMethod = "DELETE";
  }

  createApiManager() {
    return new DeleteAuthorMetricsManager(this._req, "rest");
  }
}

const deleteAuthorMetrics = async (req, res, next) => {
  const deleteAuthorMetricsRestController =
    new DeleteAuthorMetricsRestController(req, res);
  try {
    await deleteAuthorMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = deleteAuthorMetrics;
