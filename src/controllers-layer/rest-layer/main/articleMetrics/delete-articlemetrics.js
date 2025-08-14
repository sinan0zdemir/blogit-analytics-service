const { DeleteArticleMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class DeleteArticleMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("deleteArticleMetrics", "deletearticlemetrics", req, res);
    this.dataName = "articleMetrics";
    this.crudType = "delete";
    this.status = 200;
    this.httpMethod = "DELETE";
  }

  createApiManager() {
    return new DeleteArticleMetricsManager(this._req, "rest");
  }
}

const deleteArticleMetrics = async (req, res, next) => {
  const deleteArticleMetricsRestController =
    new DeleteArticleMetricsRestController(req, res);
  try {
    await deleteArticleMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = deleteArticleMetrics;
