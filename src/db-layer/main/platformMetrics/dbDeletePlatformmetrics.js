const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");

const { PlatformMetrics } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const {
  PlatformMetricsQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");

const { DBSoftDeleteSequelizeCommand } = require("dbCommand");

class DbDeletePlatformmetricsCommand extends DBSoftDeleteSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    super(input, PlatformMetrics, instanceMode);
    this.commandName = "dbDeletePlatformmetrics";
    this.nullResult = false;
    this.objectName = "platformMetrics";
    this.serviceLabel = "blogit-analytics-service";
    this.dbEvent = "blogit-analytics-service-dbevent-platformmetrics-deleted";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  initOwnership(input) {
    super.initOwnership(input);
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
    await elasticIndexer.deleteData(this.dbData.id);
  }

  //should i add this here?

  // ask about this should i rename the whereClause to dataClause???

  async transposeResult() {
    // transpose dbData
  }
}

const dbDeletePlatformmetrics = async (input) => {
  input.id = input.platformMetricsId;
  const dbDeleteCommand = new DbDeletePlatformmetricsCommand(input);
  return dbDeleteCommand.execute();
};

module.exports = dbDeletePlatformmetrics;
