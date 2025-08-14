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
const { dbDeleteAuthormetrics } = require("dbLayer");

class DeleteAuthorMetricsManager extends AuthorMetricsManager {
  constructor(request, controllerType) {
    super(request, {
      name: "deleteAuthorMetrics",
      controllerType: controllerType,
      pagination: false,
      crudType: "delete",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "authorMetrics";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.authorMetricsId = this.authorMetricsId;
  }

  readRestParameters(request) {
    this.authorMetricsId = request.params?.authorMetricsId;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.authorMetricsId = request.mcpParams.authorMetricsId;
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
    // make an awaited call to the dbDeleteAuthormetrics function to delete the authormetrics and return the result to the controller
    const authormetrics = await dbDeleteAuthormetrics(this);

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
}

module.exports = DeleteAuthorMetricsManager;
