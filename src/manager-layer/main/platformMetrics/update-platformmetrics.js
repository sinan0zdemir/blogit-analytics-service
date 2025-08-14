const PlatformMetricsManager = require("./PlatformMetricsManager");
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
const { dbUpdatePlatformmetrics } = require("dbLayer");

class UpdatePlatformMetricsManager extends PlatformMetricsManager {
  constructor(request, controllerType) {
    super(request, {
      name: "updatePlatformMetrics",
      controllerType: controllerType,
      pagination: false,
      crudType: "update",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "platformMetrics";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.platformMetricsId = this.platformMetricsId;
    jsonObj.value = this.value;
  }

  readRestParameters(request) {
    this.platformMetricsId = request.params?.platformMetricsId;
    this.value = request.body?.value;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.platformMetricsId = request.mcpParams.platformMetricsId;
    this.value = request.mcpParams.value;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  async fetchInstance() {
    const { getPlatformMetricsById } = require("dbLayer");
    this.platformMetrics = await getPlatformMetricsById(this.platformMetricsId);
    if (!this.platformMetrics) {
      throw new NotFoundError("errMsg_RecordNotFound");
    }
  }

  checkParameters() {
    if (this.platformMetricsId == null) {
      throw new BadRequestError("errMsg_platformMetricsIdisRequired");
    }

    // ID
    if (
      this.platformMetricsId &&
      !isValidObjectId(this.platformMetricsId) &&
      !isValidUUID(this.platformMetricsId)
    ) {
      throw new BadRequestError("errMsg_platformMetricsIdisNotAValidID");
    }
  }

  setOwnership() {
    this.isOwner = false;
    if (!this.session || !this.session.userId) return;

    this.isOwner = this.platformMetrics?._owner === this.session.userId;
  }

  async doBusiness() {
    // Call DbFunction
    // make an awaited call to the dbUpdatePlatformmetrics function to update the platformmetrics and return the result to the controller
    const platformmetrics = await dbUpdatePlatformmetrics(this);

    return platformmetrics;
  }

  async getRouteQuery() {
    return { $and: [{ id: this.platformMetricsId }, { isActive: true }] };

    // handle permission filter later
  }

  async getWhereClause() {
    const { convertUserQueryToSequelizeQuery } = require("common");

    const routeQuery = await this.getRouteQuery();

    return convertUserQueryToSequelizeQuery(routeQuery);
  }

  async getDataClause() {
    const { hashString } = require("common");

    const dataClause = {
      value: this.value,
    };

    return dataClause;
  }
}

module.exports = UpdatePlatformMetricsManager;
