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

const { AuthorMetricsQueryCacheInvalidator } = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getAuthorMetricsById = require("./utils/getAuthorMetricsById");

//not
//should i ask this here? is &&false intentionally added?

class DbUpdateAuthormetricsCommand extends DBUpdateSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    input.isBulk = false;
    input.updateEach = false;
    super(input, AuthorMetrics, instanceMode);
    this.isBulk = false;
    this.commandName = "dbUpdateAuthormetrics";
    this.nullResult = false;
    this.objectName = "authorMetrics";
    this.serviceLabel = "blogit-analytics-service";
    this.joinedCriteria = false;
    this.dbEvent = "blogit-analytics-service-dbevent-authormetrics-updated";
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
    this.queryCacheInvalidator = new AuthorMetricsQueryCacheInvalidator();
  }

  async indexDataToElastic() {
    const elasticIndexer = new ElasticIndexer(
      "authorMetrics",
      this.session,
      this.requestId,
    );
    const dbData = await getAuthorMetricsById(this.dbData.id);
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

const dbUpdateAuthormetrics = async (input) => {
  input.id = input.authorMetricsId;
  const dbUpdateCommand = new DbUpdateAuthormetricsCommand(input);
  return await dbUpdateCommand.execute();
};

module.exports = dbUpdateAuthormetrics;
