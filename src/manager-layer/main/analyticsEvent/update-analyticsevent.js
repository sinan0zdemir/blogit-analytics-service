const AnalyticsEventManager = require("./AnalyticsEventManager");
const { isValidObjectId, isValidUUID, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");

const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { dbUpdateAnalyticsevent } = require("dbLayer");

class UpdateAnalyticsEventManager extends AnalyticsEventManager {
  constructor(request, controllerType) {
    super(request, {
      name: "updateAnalyticsEvent",
      controllerType: controllerType,
      pagination: false,
      crudType: "update",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "analyticsEvent";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.analyticsEventId = this.analyticsEventId;
  }

  readRestParameters(request) {
    this.analyticsEventId = request.params?.analyticsEventId;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.analyticsEventId = request.mcpParams.analyticsEventId;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  async fetchInstance() {
    const { getAnalyticsEventById } = require("dbLayer");
    this.analyticsEvent = await getAnalyticsEventById(this.analyticsEventId);
    if (!this.analyticsEvent) {
      throw new NotFoundError("errMsg_RecordNotFound");
    }
  }

  checkParameters() {
    if (this.analyticsEventId == null) {
      throw new BadRequestError("errMsg_analyticsEventIdisRequired");
    }

    // ID
    if (
      this.analyticsEventId &&
      !isValidObjectId(this.analyticsEventId) &&
      !isValidUUID(this.analyticsEventId)
    ) {
      throw new BadRequestError("errMsg_analyticsEventIdisNotAValidID");
    }
  }

  setOwnership() {
    this.isOwner = false;
    if (!this.session || !this.session.userId) return;

    this.isOwner = this.analyticsEvent?._owner === this.session.userId;
  }

  async doBusiness() {
    // Call DbFunction
    // make an awaited call to the dbUpdateAnalyticsevent function to update the analyticsevent and return the result to the controller
    const analyticsevent = await dbUpdateAnalyticsevent(this);

    return analyticsevent;
  }

  async getRouteQuery() {
    return { $and: [{ id: this.analyticsEventId }, { isActive: true }] };

    // handle permission filter later
  }

  async getWhereClause() {
    const { convertUserQueryToSequelizeQuery } = require("common");

    const routeQuery = await this.getRouteQuery();

    return convertUserQueryToSequelizeQuery(routeQuery);
  }

  async getDataClause() {
    const { hashString } = require("common");

    const dataClause = {};

    return dataClause;
  }
}

module.exports = UpdateAnalyticsEventManager;
