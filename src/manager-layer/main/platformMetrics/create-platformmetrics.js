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
const { dbCreatePlatformmetrics } = require("dbLayer");

class CreatePlatformMetricsManager extends PlatformMetricsManager {
  constructor(request, controllerType) {
    super(request, {
      name: "createPlatformMetrics",
      controllerType: controllerType,
      pagination: false,
      crudType: "create",
      loginRequired: false,
      hasShareToken: false,
    });

    this.dataName = "platformMetrics";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.metricType = this.metricType;
    jsonObj.periodStart = this.periodStart;
    jsonObj.value = this.value;
  }

  readRestParameters(request) {
    this.metricType = request.body?.metricType;
    this.periodStart = request.body?.periodStart;
    this.value = request.body?.value;
    this.id = request.body?.id ?? request.query?.id ?? request.id;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.metricType = request.mcpParams.metricType;
    this.periodStart = request.mcpParams.periodStart;
    this.value = request.mcpParams.value;
    this.id = request.mcpParams?.id;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  checkParameters() {
    if (this.metricType == null) {
      throw new BadRequestError("errMsg_metricTypeisRequired");
    }

    if (this.periodStart == null) {
      throw new BadRequestError("errMsg_periodStartisRequired");
    }

    if (this.value == null) {
      throw new BadRequestError("errMsg_valueisRequired");
    }
  }

  setOwnership() {
    this.isOwner = false;
    if (!this.session || !this.session.userId) return;

    this.isOwner = this.platformMetrics?._owner === this.session.userId;
  }

  async doBusiness() {
    // Call DbFunction
    // make an awaited call to the dbCreatePlatformmetrics function to create the platformmetrics and return the result to the controller
    const platformmetrics = await dbCreatePlatformmetrics(this);

    return platformmetrics;
  }

  async getDataClause() {
    const { newUUID } = require("common");

    const { hashString } = require("common");

    if (this.id) this.platformMetricsId = this.id;
    if (!this.platformMetricsId) this.platformMetricsId = newUUID(false);

    const dataClause = {
      id: this.platformMetricsId,
      metricType: this.metricType,
      periodStart: this.periodStart,
      value: this.value,
    };

    return dataClause;
  }
}

module.exports = CreatePlatformMetricsManager;
