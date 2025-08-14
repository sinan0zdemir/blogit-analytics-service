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
const { dbCreateAnalyticsevent } = require("dbLayer");

class CreateAnalyticsEventManager extends AnalyticsEventManager {
  constructor(request, controllerType) {
    super(request, {
      name: "createAnalyticsEvent",
      controllerType: controllerType,
      pagination: false,
      crudType: "create",
      loginRequired: false,
      hasShareToken: false,
    });

    this.dataName = "analyticsEvent";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.eventType = this.eventType;
    jsonObj.entityType = this.entityType;
    jsonObj.entityId = this.entityId;
    jsonObj.userId = this.userId;
    jsonObj.eventTimestamp = this.eventTimestamp;
    jsonObj.details = this.details;
  }

  readRestParameters(request) {
    this.eventType = request.body?.eventType;
    this.entityType = request.body?.entityType;
    this.entityId = request.body?.entityId;
    this.userId = request.body?.userId;
    this.eventTimestamp = request.body?.eventTimestamp;
    this.details = request.body?.details;
    this.id = request.body?.id ?? request.query?.id ?? request.id;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.eventType = request.mcpParams.eventType;
    this.entityType = request.mcpParams.entityType;
    this.entityId = request.mcpParams.entityId;
    this.userId = request.mcpParams.userId;
    this.eventTimestamp = request.mcpParams.eventTimestamp;
    this.details = request.mcpParams.details;
    this.id = request.mcpParams?.id;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  checkParameters() {
    if (this.eventType == null) {
      throw new BadRequestError("errMsg_eventTypeisRequired");
    }

    if (this.eventTimestamp == null) {
      throw new BadRequestError("errMsg_eventTimestampisRequired");
    }

    // ID
    if (
      this.entityId &&
      !isValidObjectId(this.entityId) &&
      !isValidUUID(this.entityId)
    ) {
      throw new BadRequestError("errMsg_entityIdisNotAValidID");
    }

    // ID
    if (
      this.userId &&
      !isValidObjectId(this.userId) &&
      !isValidUUID(this.userId)
    ) {
      throw new BadRequestError("errMsg_userIdisNotAValidID");
    }
  }

  setOwnership() {
    this.isOwner = false;
    if (!this.session || !this.session.userId) return;

    this.isOwner = this.analyticsEvent?._owner === this.session.userId;
  }

  async doBusiness() {
    // Call DbFunction
    // make an awaited call to the dbCreateAnalyticsevent function to create the analyticsevent and return the result to the controller
    const analyticsevent = await dbCreateAnalyticsevent(this);

    return analyticsevent;
  }

  async getDataClause() {
    const { newUUID } = require("common");

    const { hashString } = require("common");

    if (this.id) this.analyticsEventId = this.id;
    if (!this.analyticsEventId) this.analyticsEventId = newUUID(false);

    const dataClause = {
      id: this.analyticsEventId,
      eventType: this.eventType,
      entityType: this.entityType,
      entityId: this.entityId,
      userId: this.userId,
      eventTimestamp: this.eventTimestamp,
      details: this.details
        ? typeof this.details == "string"
          ? JSON.parse(this.details)
          : this.details
        : null,
    };

    return dataClause;
  }
}

module.exports = CreateAnalyticsEventManager;
