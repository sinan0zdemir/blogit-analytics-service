const { UpdateAnalyticsEventManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class UpdateAnalyticsEventRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("updateAnalyticsEvent", "updateanalyticsevent", req, res);
    this.dataName = "analyticsEvent";
    this.crudType = "update";
    this.status = 200;
    this.httpMethod = "PATCH";
  }

  createApiManager() {
    return new UpdateAnalyticsEventManager(this._req, "rest");
  }
}

const updateAnalyticsEvent = async (req, res, next) => {
  const updateAnalyticsEventRestController =
    new UpdateAnalyticsEventRestController(req, res);
  try {
    await updateAnalyticsEventRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = updateAnalyticsEvent;
