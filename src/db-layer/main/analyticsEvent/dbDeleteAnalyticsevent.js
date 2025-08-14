const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");

const { AnalyticsEvent } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const {
  AnalyticsEventQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");

const { DBSoftDeleteSequelizeCommand } = require("dbCommand");

class DbDeleteAnalyticseventCommand extends DBSoftDeleteSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    super(input, AnalyticsEvent, instanceMode);
    this.commandName = "dbDeleteAnalyticsevent";
    this.nullResult = false;
    this.objectName = "analyticsEvent";
    this.serviceLabel = "blogit-analytics-service";
    this.dbEvent = "blogit-analytics-service-dbevent-analyticsevent-deleted";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  initOwnership(input) {
    super.initOwnership(input);
  }

  async createQueryCacheInvalidator() {
    this.queryCacheInvalidator = new AnalyticsEventQueryCacheInvalidator();
  }

  async indexDataToElastic() {
    const elasticIndexer = new ElasticIndexer(
      "analyticsEvent",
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

const dbDeleteAnalyticsevent = async (input) => {
  input.id = input.analyticsEventId;
  const dbDeleteCommand = new DbDeleteAnalyticseventCommand(input);
  return dbDeleteCommand.execute();
};

module.exports = dbDeleteAnalyticsevent;
