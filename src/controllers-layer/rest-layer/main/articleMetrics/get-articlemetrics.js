const { GetArticleMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class GetArticleMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("getArticleMetrics", "getarticlemetrics", req, res);
    this.dataName = "articleMetrics";
    this.crudType = "get";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new GetArticleMetricsManager(this._req, "rest");
  }
}

const getArticleMetrics = async (req, res, next) => {
  const getArticleMetricsRestController = new GetArticleMetricsRestController(
    req,
    res,
  );
  try {
    await getArticleMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = getArticleMetrics;
