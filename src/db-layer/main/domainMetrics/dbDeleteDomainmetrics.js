const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");

const { DomainMetrics } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const { DomainMetricsQueryCacheInvalidator } = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");

const { DBSoftDeleteSequelizeCommand } = require("dbCommand");

class DbDeleteDomainmetricsCommand extends DBSoftDeleteSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    super(input, DomainMetrics, instanceMode);
    this.commandName = "dbDeleteDomainmetrics";
    this.nullResult = false;
    this.objectName = "domainMetrics";
    this.serviceLabel = "blogit-analytics-service";
    this.dbEvent = "blogit-analytics-service-dbevent-domainmetrics-deleted";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  initOwnership(input) {
    super.initOwnership(input);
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
    await elasticIndexer.deleteData(this.dbData.id);
  }

  //should i add this here?

  // ask about this should i rename the whereClause to dataClause???

  async transposeResult() {
    // transpose dbData
  }
}

const dbDeleteDomainmetrics = async (input) => {
  input.id = input.domainMetricsId;
  const dbDeleteCommand = new DbDeleteDomainmetricsCommand(input);
  return dbDeleteCommand.execute();
};

module.exports = dbDeleteDomainmetrics;
