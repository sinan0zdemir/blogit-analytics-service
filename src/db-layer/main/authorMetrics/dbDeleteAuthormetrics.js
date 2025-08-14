const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");

const { AuthorMetrics } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const { AuthorMetricsQueryCacheInvalidator } = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");

const { DBSoftDeleteSequelizeCommand } = require("dbCommand");

class DbDeleteAuthormetricsCommand extends DBSoftDeleteSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    super(input, AuthorMetrics, instanceMode);
    this.commandName = "dbDeleteAuthormetrics";
    this.nullResult = false;
    this.objectName = "authorMetrics";
    this.serviceLabel = "blogit-analytics-service";
    this.dbEvent = "blogit-analytics-service-dbevent-authormetrics-deleted";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  initOwnership(input) {
    super.initOwnership(input);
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
    await elasticIndexer.deleteData(this.dbData.id);
  }

  //should i add this here?

  // ask about this should i rename the whereClause to dataClause???

  async transposeResult() {
    // transpose dbData
  }
}

const dbDeleteAuthormetrics = async (input) => {
  input.id = input.authorMetricsId;
  const dbDeleteCommand = new DbDeleteAuthormetricsCommand(input);
  return dbDeleteCommand.execute();
};

module.exports = dbDeleteAuthormetrics;
