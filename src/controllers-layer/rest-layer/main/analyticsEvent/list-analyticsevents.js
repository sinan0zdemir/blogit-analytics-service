const { ListAnalyticsEventsManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class ListAnalyticsEventsRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("listAnalyticsEvents", "listanalyticsevents", req, res);
    this.dataName = "analyticsEvents";
    this.crudType = "getList";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new ListAnalyticsEventsManager(this._req, "rest");
  }
}

const listAnalyticsEvents = async (req, res, next) => {
  const listAnalyticsEventsRestController =
    new ListAnalyticsEventsRestController(req, res);
  try {
    await listAnalyticsEventsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = listAnalyticsEvents;
