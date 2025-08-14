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

const {
  PlatformMetricsQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getPlatformMetricsById = require("./utils/getPlatformMetricsById");

//not
//should i ask this here? is &&false intentionally added?

class DbUpdatePlatformmetricsCommand extends DBUpdateSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    input.isBulk = false;
    input.updateEach = false;
    super(input, PlatformMetrics, instanceMode);
    this.isBulk = false;
    this.commandName = "dbUpdatePlatformmetrics";
    this.nullResult = false;
    this.objectName = "platformMetrics";
    this.serviceLabel = "blogit-analytics-service";
    this.joinedCriteria = false;
    this.dbEvent = "blogit-analytics-service-dbevent-platformmetrics-updated";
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
    this.queryCacheInvalidator = new PlatformMetricsQueryCacheInvalidator();
  }

  async indexDataToElastic() {
    const elasticIndexer = new ElasticIndexer(
      "platformMetrics",
      this.session,
      this.requestId,
    );
    const dbData = await getPlatformMetricsById(this.dbData.id);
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

const dbUpdatePlatformmetrics = async (input) => {
  input.id = input.platformMetricsId;
  const dbUpdateCommand = new DbUpdatePlatformmetricsCommand(input);
  return await dbUpdateCommand.execute();
};

module.exports = dbUpdatePlatformmetrics;
