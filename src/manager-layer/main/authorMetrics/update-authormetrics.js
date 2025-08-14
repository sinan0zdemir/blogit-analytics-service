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
const { dbUpdateAuthormetrics } = require("dbLayer");

class UpdateAuthorMetricsManager extends AuthorMetricsManager {
  constructor(request, controllerType) {
    super(request, {
      name: "updateAuthorMetrics",
      controllerType: controllerType,
      pagination: false,
      crudType: "update",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "authorMetrics";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.authorMetricsId = this.authorMetricsId;
    jsonObj.value = this.value;
  }

  readRestParameters(request) {
    this.authorMetricsId = request.params?.authorMetricsId;
    this.value = request.body?.value;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.authorMetricsId = request.mcpParams.authorMetricsId;
    this.value = request.mcpParams.value;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  async fetchInstance() {
    const { getAuthorMetricsById } = require("dbLayer");
    this.authorMetrics = await getAuthorMetricsById(this.authorMetricsId);
    if (!this.authorMetrics) {
      throw new NotFoundError("errMsg_RecordNotFound");
    }
  }

  checkParameters() {
    if (this.authorMetricsId == null) {
      throw new BadRequestError("errMsg_authorMetricsIdisRequired");
    }

    // ID
    if (
      this.authorMetricsId &&
      !isValidObjectId(this.authorMetricsId) &&
      !isValidUUID(this.authorMetricsId)
    ) {
      throw new BadRequestError("errMsg_authorMetricsIdisNotAValidID");
    }
  }

  setOwnership() {
    this.isOwner = false;
    if (!this.session || !this.session.userId) return;

    this.isOwner = this.authorMetrics?._owner === this.session.userId;
  }

  async doBusiness() {
    // Call DbFunction
    // make an awaited call to the dbUpdateAuthormetrics function to update the authormetrics and return the result to the controller
    const authormetrics = await dbUpdateAuthormetrics(this);

    return authormetrics;
  }

  async getRouteQuery() {
    return { $and: [{ id: this.authorMetricsId }, { isActive: true }] };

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

module.exports = UpdateAuthorMetricsManager;
