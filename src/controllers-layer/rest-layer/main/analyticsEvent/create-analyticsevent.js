const { CreateAnalyticsEventManager } = require("managers");

const AnalyticsRestController = require("../../AnalyticsServiceRestController");

class CreateAnalyticsEventRestController extends AnalyticsRestController {
  constructor(req, res) {
    super("createAnalyticsEvent", "createanalyticsevent", req, res);
    this.dataName = "analyticsEvent";
    this.crudType = "create";
    this.status = 201;
    this.httpMethod = "POST";
  }

  createApiManager() {
    return new CreateAnalyticsEventManager(this._req, "rest");
  }
}

const createAnalyticsEvent = async (req, res, next) => {
  const createAnalyticsEventRestController =
    new CreateAnalyticsEventRestController(req, res);
  try {
    await createAnalyticsEventRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = createAnalyticsEvent;
