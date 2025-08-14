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
  ArticleMetricsQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getArticleMetricsById = require("./utils/getArticleMetricsById");

//not
//should i ask this here? is &&false intentionally added?

class DbUpdateArticlemetricsCommand extends DBUpdateSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    input.isBulk = false;
    input.updateEach = false;
    super(input, ArticleMetrics, instanceMode);
    this.isBulk = false;
    this.commandName = "dbUpdateArticlemetrics";
    this.nullResult = false;
    this.objectName = "articleMetrics";
    this.serviceLabel = "blogit-analytics-service";
    this.joinedCriteria = false;
    this.dbEvent = "blogit-analytics-service-dbevent-articlemetrics-updated";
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
    this.queryCacheInvalidator = new ArticleMetricsQueryCacheInvalidator();
  }

  async indexDataToElastic() {
    const elasticIndexer = new ElasticIndexer(
      "articleMetrics",
      this.session,
      this.requestId,
    );
    const dbData = await getArticleMetricsById(this.dbData.id);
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

const dbUpdateArticlemetrics = async (input) => {
  input.id = input.articleMetricsId;
  const dbUpdateCommand = new DbUpdateArticlemetricsCommand(input);
  return await dbUpdateCommand.execute();
};

module.exports = dbUpdateArticlemetrics;
