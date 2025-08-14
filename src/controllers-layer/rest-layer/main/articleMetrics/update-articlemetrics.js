const { UpdateArticleMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class UpdateArticleMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("updateArticleMetrics", "updatearticlemetrics", req, res);
    this.dataName = "articleMetrics";
    this.crudType = "update";
    this.status = 200;
    this.httpMethod = "PATCH";
  }

  createApiManager() {
    return new UpdateArticleMetricsManager(this._req, "rest");
  }
}

const updateArticleMetrics = async (req, res, next) => {
  const updateArticleMetricsRestController =
    new UpdateArticleMetricsRestController(req, res);
  try {
    await updateArticleMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = updateArticleMetrics;
