const DomainMetricsManager = require("./DomainMetricsManager");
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
const { dbDeleteDomainmetrics } = require("dbLayer");

class DeleteDomainMetricsManager extends DomainMetricsManager {
  constructor(request, controllerType) {
    super(request, {
      name: "deleteDomainMetrics",
      controllerType: controllerType,
      pagination: false,
      crudType: "delete",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "domainMetrics";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.domainMetricsId = this.domainMetricsId;
  }

  readRestParameters(request) {
    this.domainMetricsId = request.params?.domainMetricsId;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.domainMetricsId = request.mcpParams.domainMetricsId;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  async fetchInstance() {
    const { getDomainMetricsById } = require("dbLayer");
    this.domainMetrics = await getDomainMetricsById(this.domainMetricsId);
    if (!this.domainMetrics) {
      throw new NotFoundError("errMsg_RecordNotFound");
    }
  }

  checkParameters() {
    if (this.domainMetricsId == null) {
      throw new BadRequestError("errMsg_domainMetricsIdisRequired");
    }

    // ID
    if (
      this.domainMetricsId &&
      !isValidObjectId(this.domainMetricsId) &&
      !isValidUUID(this.domainMetricsId)
    ) {
      throw new BadRequestError("errMsg_domainMetricsIdisNotAValidID");
    }
  }

  setOwnership() {
    this.isOwner = false;
    if (!this.session || !this.session.userId) return;

    this.isOwner = this.domainMetrics?._owner === this.session.userId;
  }

  async doBusiness() {
    // Call DbFunction
    // make an awaited call to the dbDeleteDomainmetrics function to delete the domainmetrics and return the result to the controller
    const domainmetrics = await dbDeleteDomainmetrics(this);

    return domainmetrics;
  }

  async getRouteQuery() {
    return { $and: [{ id: this.domainMetricsId }, { isActive: true }] };

    // handle permission filter later
  }

  async getWhereClause() {
    const { convertUserQueryToSequelizeQuery } = require("common");

    const routeQuery = await this.getRouteQuery();

    return convertUserQueryToSequelizeQuery(routeQuery);
  }
}

module.exports = DeleteDomainMetricsManager;
