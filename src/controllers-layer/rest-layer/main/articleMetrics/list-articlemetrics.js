const { ListArticleMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class ListArticleMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("listArticleMetrics", "listarticlemetrics", req, res);
    this.dataName = "articleMetricses";
    this.crudType = "getList";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new ListArticleMetricsManager(this._req, "rest");
  }
}

const listArticleMetrics = async (req, res, next) => {
  const listArticleMetricsRestController = new ListArticleMetricsRestController(
    req,
    res,
  );
  try {
    await listArticleMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = listArticleMetrics;
