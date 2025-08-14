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
const { dbCreateDomainmetrics } = require("dbLayer");

class CreateDomainMetricsManager extends DomainMetricsManager {
  constructor(request, controllerType) {
    super(request, {
      name: "createDomainMetrics",
      controllerType: controllerType,
      pagination: false,
      crudType: "create",
      loginRequired: false,
      hasShareToken: false,
    });

    this.dataName = "domainMetrics";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.domainId = this.domainId;
    jsonObj.metricType = this.metricType;
    jsonObj.periodStart = this.periodStart;
    jsonObj.value = this.value;
  }

  readRestParameters(request) {
    this.domainId = request.body?.domainId;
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
    this.domainId = request.mcpParams.domainId;
    this.metricType = request.mcpParams.metricType;
    this.periodStart = request.mcpParams.periodStart;
    this.value = request.mcpParams.value;
    this.id = request.mcpParams?.id;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  checkParameters() {
    if (this.domainId == null) {
      throw new BadRequestError("errMsg_domainIdisRequired");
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
      this.domainId &&
      !isValidObjectId(this.domainId) &&
      !isValidUUID(this.domainId)
    ) {
      throw new BadRequestError("errMsg_domainIdisNotAValidID");
    }
  }

  setOwnership() {
    this.isOwner = false;
    if (!this.session || !this.session.userId) return;

    this.isOwner = this.domainMetrics?._owner === this.session.userId;
  }

  async doBusiness() {
    // Call DbFunction
    // make an awaited call to the dbCreateDomainmetrics function to create the domainmetrics and return the result to the controller
    const domainmetrics = await dbCreateDomainmetrics(this);

    return domainmetrics;
  }

  async getDataClause() {
    const { newUUID } = require("common");

    const { hashString } = require("common");

    if (this.id) this.domainMetricsId = this.id;
    if (!this.domainMetricsId) this.domainMetricsId = newUUID(false);

    const dataClause = {
      id: this.domainMetricsId,
      domainId: this.domainId,
      metricType: this.metricType,
      periodStart: this.periodStart,
      value: this.value,
    };

    return dataClause;
  }
}

module.exports = CreateDomainMetricsManager;
