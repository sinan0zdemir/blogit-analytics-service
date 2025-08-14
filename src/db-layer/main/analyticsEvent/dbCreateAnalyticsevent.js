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

const { DBCreateSequelizeCommand } = require("dbCommand");

const {
  AnalyticsEventQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getAnalyticsEventById = require("./utils/getAnalyticsEventById");

class DbCreateAnalyticseventCommand extends DBCreateSequelizeCommand {
  constructor(input) {
    super(input);
    this.commandName = "dbCreateAnalyticsevent";
    this.objectName = "analyticsEvent";
    this.serviceLabel = "blogit-analytics-service";
    this.dbEvent = "blogit-analytics-service-dbevent-analyticsevent-created";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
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

  // should i add hooksDbLayer here?

  // ask about this should i rename the whereClause to dataClause???

  async create_childs() {}

  async transposeResult() {
    // transpose dbData
  }

  async runDbCommand() {
    await super.runDbCommand();

    let analyticsEvent = null;
    let whereClause = {};
    let updated = false;
    let exists = false;
    try {
      whereClause = {
        eventType: this.dataClause.eventType,
        entityId: this.dataClause.entityId,
        eventTimestamp: this.dataClause.eventTimestamp,
      };

      analyticsEvent =
        analyticsEvent ||
        (await AnalyticsEvent.findOne({ where: whereClause }));

      if (analyticsEvent) {
        throw new BadRequestError(
          "errMsg_DuplicateIndexErrorWithFields:" +
            "eventType-entityId-eventTimestamp",
        );
      }

      if (!updated && this.dataClause.id && !exists) {
        analyticsEvent =
          analyticsEvent || (await AnalyticsEvent.findByPk(this.dataClause.id));
        if (analyticsEvent) {
          delete this.dataClause.id;
          this.dataClause.isActive = true;
          await analyticsEvent.update(this.dataClause);
          updated = true;
        }
      }
    } catch (error) {
      const eDetail = {
        whereClause: this.normalizeSequalizeOps(whereClause),
        dataClause: this.dataClause,
        errorStack: error.stack,
        checkoutResult: this.input.checkoutResult,
      };
      throw new HttpServerError(
        "Error in checking unique index when creating AnalyticsEvent",
        eDetail,
      );
    }

    if (!updated && !exists) {
      analyticsEvent = await AnalyticsEvent.create(this.dataClause);
    }

    this.dbData = analyticsEvent.getData();
    this.input.analyticsEvent = this.dbData;
    await this.create_childs();
  }
}

const dbCreateAnalyticsevent = async (input) => {
  const dbCreateCommand = new DbCreateAnalyticseventCommand(input);
  return await dbCreateCommand.execute();
};

module.exports = dbCreateAnalyticsevent;
