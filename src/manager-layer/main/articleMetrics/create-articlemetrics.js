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
const { dbCreateArticlemetrics } = require("dbLayer");

class CreateArticleMetricsManager extends ArticleMetricsManager {
  constructor(request, controllerType) {
    super(request, {
      name: "createArticleMetrics",
      controllerType: controllerType,
      pagination: false,
      crudType: "create",
      loginRequired: false,
      hasShareToken: false,
    });

    this.dataName = "articleMetrics";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.articleId = this.articleId;
    jsonObj.metricType = this.metricType;
    jsonObj.periodStart = this.periodStart;
    jsonObj.value = this.value;
  }

  readRestParameters(request) {
    this.articleId = request.body?.articleId;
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
    this.articleId = request.mcpParams.articleId;
    this.metricType = request.mcpParams.metricType;
    this.periodStart = request.mcpParams.periodStart;
    this.value = request.mcpParams.value;
    this.id = request.mcpParams?.id;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  checkParameters() {
    if (this.articleId == null) {
      throw new BadRequestError("errMsg_articleIdisRequired");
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
      this.articleId &&
      !isValidObjectId(this.articleId) &&
      !isValidUUID(this.articleId)
    ) {
      throw new BadRequestError("errMsg_articleIdisNotAValidID");
    }
  }

  setOwnership() {
    this.isOwner = false;
    if (!this.session || !this.session.userId) return;

    this.isOwner = this.articleMetrics?._owner === this.session.userId;
  }

  async doBusiness() {
    // Call DbFunction
    // make an awaited call to the dbCreateArticlemetrics function to create the articlemetrics and return the result to the controller
    const articlemetrics = await dbCreateArticlemetrics(this);

    return articlemetrics;
  }

  async getDataClause() {
    const { newUUID } = require("common");

    const { hashString } = require("common");

    if (this.id) this.articleMetricsId = this.id;
    if (!this.articleMetricsId) this.articleMetricsId = newUUID(false);

    const dataClause = {
      id: this.articleMetricsId,
      articleId: this.articleId,
      metricType: this.metricType,
      periodStart: this.periodStart,
      value: this.value,
    };

    return dataClause;
  }
}

module.exports = CreateArticleMetricsManager;
