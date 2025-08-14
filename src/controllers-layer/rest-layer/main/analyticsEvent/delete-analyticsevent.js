const { DeleteAnalyticsEventManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class DeleteAnalyticsEventRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("deleteAnalyticsEvent", "deleteanalyticsevent", req, res);
    this.dataName = "analyticsEvent";
    this.crudType = "delete";
    this.status = 200;
    this.httpMethod = "DELETE";
  }

  createApiManager() {
    return new DeleteAnalyticsEventManager(this._req, "rest");
  }
}

const deleteAnalyticsEvent = async (req, res, next) => {
  const deleteAnalyticsEventRestController =
    new DeleteAnalyticsEventRestController(req, res);
  try {
    await deleteAnalyticsEventRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = deleteAnalyticsEvent;
