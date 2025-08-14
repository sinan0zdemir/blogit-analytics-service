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
const { dbGetPlatformmetrics } = require("dbLayer");

class GetPlatformMetricsManager extends PlatformMetricsManager {
  constructor(request, controllerType) {
    super(request, {
      name: "getPlatformMetrics",
      controllerType: controllerType,
      pagination: false,
      crudType: "get",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "platformMetrics";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.platformMetricsId = this.platformMetricsId;
  }

  readRestParameters(request) {
    this.platformMetricsId = request.params?.platformMetricsId;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.platformMetricsId = request.mcpParams.platformMetricsId;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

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
    // make an awaited call to the dbGetPlatformmetrics function to get the platformmetrics and return the result to the controller
    const platformmetrics = await dbGetPlatformmetrics(this);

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
}

module.exports = GetPlatformMetricsManager;
