const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");

const {
  AnalyticsEvent,
  ArticleMetrics,
  AuthorMetrics,
  DomainMetrics,
  PlatformMetrics,
} = require("models");
const { Op } = require("sequelize");
const { sequelize } = require("common");

const { DBUpdateSequelizeCommand } = require("dbCommand");

const { DomainMetricsQueryCacheInvalidator } = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getDomainMetricsById = require("./utils/getDomainMetricsById");

//not
//should i ask this here? is &&false intentionally added?

class DbUpdateDomainmetricsCommand extends DBUpdateSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    input.isBulk = false;
    input.updateEach = false;
    super(input, DomainMetrics, instanceMode);
    this.isBulk = false;
    this.commandName = "dbUpdateDomainmetrics";
    this.nullResult = false;
    this.objectName = "domainMetrics";
    this.serviceLabel = "blogit-analytics-service";
    this.joinedCriteria = false;
    this.dbEvent = "blogit-analytics-service-dbevent-domainmetrics-updated";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  initOwnership(input) {
    super.initOwnership(input);
  }

  async transposeResult() {
    // transpose dbData
  }

  async createQueryCacheInvalidator() {
    this.queryCacheInvalidator = new DomainMetricsQueryCacheInvalidator();
  }

  async indexDataToElastic() {
    const elasticIndexer = new ElasticIndexer(
      "domainMetrics",
      this.session,
      this.requestId,
    );
    const dbData = await getDomainMetricsById(this.dbData.id);
    await elasticIndexer.indexData(dbData);
  }

  // ask about this should i rename the whereClause to dataClause???

  async setCalculatedFieldsAfterInstance(data) {
    const input = this.input;
  }

  buildIncludes(forWhereClause) {
    if (!this.input.getJoins) forWhereClause = true;
    const includes = [];
    return includes;
  }
}

const dbUpdateDomainmetrics = async (input) => {
  input.id = input.domainMetricsId;
  const dbUpdateCommand = new DbUpdateDomainmetricsCommand(input);
  return await dbUpdateCommand.execute();
};

module.exports = dbUpdateDomainmetrics;
