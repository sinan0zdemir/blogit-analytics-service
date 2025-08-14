const ArticleMetricsManager = require("./ArticleMetricsManager");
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
const { dbUpdateArticlemetrics } = require("dbLayer");

class UpdateArticleMetricsManager extends ArticleMetricsManager {
  constructor(request, controllerType) {
    super(request, {
      name: "updateArticleMetrics",
      controllerType: controllerType,
      pagination: false,
      crudType: "update",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "articleMetrics";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.articleMetricsId = this.articleMetricsId;
    jsonObj.value = this.value;
  }

  readRestParameters(request) {
    this.articleMetricsId = request.params?.articleMetricsId;
    this.value = request.body?.value;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.articleMetricsId = request.mcpParams.articleMetricsId;
    this.value = request.mcpParams.value;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  async fetchInstance() {
    const { getArticleMetricsById } = require("dbLayer");
    this.articleMetrics = await getArticleMetricsById(this.articleMetricsId);
    if (!this.articleMetrics) {
      throw new NotFoundError("errMsg_RecordNotFound");
    }
  }

  checkParameters() {
    if (this.articleMetricsId == null) {
      throw new BadRequestError("errMsg_articleMetricsIdisRequired");
    }

    // ID
    if (
      this.articleMetricsId &&
      !isValidObjectId(this.articleMetricsId) &&
      !isValidUUID(this.articleMetricsId)
    ) {
      throw new BadRequestError("errMsg_articleMetricsIdisNotAValidID");
    }
  }

  setOwnership() {
    this.isOwner = false;
    if (!this.session || !this.session.userId) return;

    this.isOwner = this.articleMetrics?._owner === this.session.userId;
  }

  async doBusiness() {
    // Call DbFunction
    // make an awaited call to the dbUpdateArticlemetrics function to update the articlemetrics and return the result to the controller
    const articlemetrics = await dbUpdateArticlemetrics(this);

    return articlemetrics;
  }

  async getRouteQuery() {
    return { $and: [{ id: this.articleMetricsId }, { isActive: true }] };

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

module.exports = UpdateArticleMetricsManager;
