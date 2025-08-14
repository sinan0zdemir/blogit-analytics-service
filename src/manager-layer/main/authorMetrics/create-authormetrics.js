const AuthorMetricsManager = require("./AuthorMetricsManager");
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
const { dbCreateAuthormetrics } = require("dbLayer");

class CreateAuthorMetricsManager extends AuthorMetricsManager {
  constructor(request, controllerType) {
    super(request, {
      name: "createAuthorMetrics",
      controllerType: controllerType,
      pagination: false,
      crudType: "create",
      loginRequired: false,
      hasShareToken: false,
    });

    this.dataName = "authorMetrics";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.authorId = this.authorId;
    jsonObj.metricType = this.metricType;
    jsonObj.periodStart = this.periodStart;
    jsonObj.value = this.value;
  }

  readRestParameters(request) {
    this.authorId = request.body?.authorId;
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
    this.authorId = request.mcpParams.authorId;
    this.metricType = request.mcpParams.metricType;
    this.periodStart = request.mcpParams.periodStart;
    this.value = request.mcpParams.value;
    this.id = request.mcpParams?.id;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  checkParameters() {
    if (this.authorId == null) {
      throw new BadRequestError("errMsg_authorIdisRequired");
    }

    if (this.metricType == null) {
      throw new BadRequestError("errMsg_metricTypeisRequired");
    }

    if (this.periodStart == null) {
      throw new BadRequestError("errMsg_periodStartisRequired");
    }

    if (this.value == null) {
      throw new BadRequestError("errMsg_valueisRequired");
    }

    // ID
    if (
      this.authorId &&
      !isValidObjectId(this.authorId) &&
      !isValidUUID(this.authorId)
    ) {
      throw new BadRequestError("errMsg_authorIdisNotAValidID");
    }
  }

  setOwnership() {
    this.isOwner = false;
    if (!this.session || !this.session.userId) return;

    this.isOwner = this.authorMetrics?._owner === this.session.userId;
  }

  async doBusiness() {
    // Call DbFunction
    // make an awaited call to the dbCreateAuthormetrics function to create the authormetrics and return the result to the controller
    const authormetrics = await dbCreateAuthormetrics(this);

    return authormetrics;
  }

  async getDataClause() {
    const { newUUID } = require("common");

    const { hashString } = require("common");

    if (this.id) this.authorMetricsId = this.id;
    if (!this.authorMetricsId) this.authorMetricsId = newUUID(false);

    const dataClause = {
      id: this.authorMetricsId,
      authorId: this.authorId,
      metricType: this.metricType,
      periodStart: this.periodStart,
      value: this.value,
    };

    return dataClause;
  }
}

module.exports = CreateAuthorMetricsManager;
