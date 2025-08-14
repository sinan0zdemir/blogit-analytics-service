const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");

const { ArticleMetrics } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const {
  ArticleMetricsQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");

const { DBSoftDeleteSequelizeCommand } = require("dbCommand");

class DbDeleteArticlemetricsCommand extends DBSoftDeleteSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    super(input, ArticleMetrics, instanceMode);
    this.commandName = "dbDeleteArticlemetrics";
    this.nullResult = false;
    this.objectName = "articleMetrics";
    this.serviceLabel = "blogit-analytics-service";
    this.dbEvent = "blogit-analytics-service-dbevent-articlemetrics-deleted";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  initOwnership(input) {
    super.initOwnership(input);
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
    await elasticIndexer.deleteData(this.dbData.id);
  }

  //should i add this here?

  // ask about this should i rename the whereClause to dataClause???

  async transposeResult() {
    // transpose dbData
  }
}

const dbDeleteArticlemetrics = async (input) => {
  input.id = input.articleMetricsId;
  const dbDeleteCommand = new DbDeleteArticlemetricsCommand(input);
  return dbDeleteCommand.execute();
};

module.exports = dbDeleteArticlemetrics;
