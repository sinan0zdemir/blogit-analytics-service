const { CreateArticleMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class CreateArticleMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("createArticleMetrics", "createarticlemetrics", req, res);
    this.dataName = "articleMetrics";
    this.crudType = "create";
    this.status = 201;
    this.httpMethod = "POST";
  }

  createApiManager() {
    return new CreateArticleMetricsManager(this._req, "rest");
  }
}

const createArticleMetrics = async (req, res, next) => {
  const createArticleMetricsRestController =
    new CreateArticleMetricsRestController(req, res);
  try {
    await createArticleMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = createArticleMetrics;
