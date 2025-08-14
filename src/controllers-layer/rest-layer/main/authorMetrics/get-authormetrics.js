const { GetAuthorMetricsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class GetAuthorMetricsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("getAuthorMetrics", "getauthormetrics", req, res);
    this.dataName = "authorMetrics";
    this.crudType = "get";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new GetAuthorMetricsManager(this._req, "rest");
  }
}

const getAuthorMetrics = async (req, res, next) => {
  const getAuthorMetricsRestController = new GetAuthorMetricsRestController(
    req,
    res,
  );
  try {
    await getAuthorMetricsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = getAuthorMetrics;
