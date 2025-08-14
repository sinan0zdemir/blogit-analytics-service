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
  AnalyticsEventQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getAnalyticsEventById = require("./utils/getAnalyticsEventById");

//not
//should i ask this here? is &&false intentionally added?

class DbUpdateAnalyticseventCommand extends DBUpdateSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    input.isBulk = false;
    input.updateEach = false;
    super(input, AnalyticsEvent, instanceMode);
    this.isBulk = false;
    this.commandName = "dbUpdateAnalyticsevent";
    this.nullResult = false;
    this.objectName = "analyticsEvent";
    this.serviceLabel = "blogit-analytics-service";
    this.joinedCriteria = false;
    this.dbEvent = "blogit-analytics-service-dbevent-analyticsevent-updated";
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
    this.queryCacheInvalidator = new AnalyticsEventQueryCacheInvalidator();
  }

  async indexDataToElastic() {
    const elasticIndexer = new ElasticIndexer(
      "analyticsEvent",
      this.session,
      this.requestId,
    );
    const dbData = await getAnalyticsEventById(this.dbData.id);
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

const dbUpdateAnalyticsevent = async (input) => {
  input.id = input.analyticsEventId;
  const dbUpdateCommand = new DbUpdateAnalyticseventCommand(input);
  return await dbUpdateCommand.execute();
};

module.exports = dbUpdateAnalyticsevent;
