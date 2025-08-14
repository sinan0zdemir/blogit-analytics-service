const { GetAnalyticsEventManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class GetAnalyticsEventRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("getAnalyticsEvent", "getanalyticsevent", req, res);
    this.dataName = "analyticsEvent";
    this.crudType = "get";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new GetAnalyticsEventManager(this._req, "rest");
  }
}

const getAnalyticsEvent = async (req, res, next) => {
  const getAnalyticsEventRestController = new GetAnalyticsEventRestController(
    req,
    res,
  );
  try {
    await getAnalyticsEventRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = getAnalyticsEvent;
