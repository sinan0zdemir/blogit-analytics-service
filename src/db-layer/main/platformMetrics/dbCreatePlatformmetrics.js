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

const { DBCreateSequelizeCommand } = require("dbCommand");

const {
  PlatformMetricsQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getPlatformMetricsById = require("./utils/getPlatformMetricsById");

class DbCreatePlatformmetricsCommand extends DBCreateSequelizeCommand {
  constructor(input) {
    super(input);
    this.commandName = "dbCreatePlatformmetrics";
    this.objectName = "platformMetrics";
    this.serviceLabel = "blogit-analytics-service";
    this.dbEvent = "blogit-analytics-service-dbevent-platformmetrics-created";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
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

  // should i add hooksDbLayer here?

  // ask about this should i rename the whereClause to dataClause???

  async create_childs() {}

  async transposeResult() {
    // transpose dbData
  }

  async runDbCommand() {
    await super.runDbCommand();

    let platformMetrics = null;
    let whereClause = {};
    let updated = false;
    let exists = false;
    try {
      whereClause = {
        metricType: this.dataClause.metricType,
        periodStart: this.dataClause.periodStart,
      };

      platformMetrics =
        platformMetrics ||
        (await PlatformMetrics.findOne({ where: whereClause }));

      if (platformMetrics) {
        delete this.dataClause.id;
        this.dataClause.isActive = true;
        if (!updated) await platformMetrics.update(this.dataClause);
        updated = true;
      }

      if (!updated && this.dataClause.id && !exists) {
        platformMetrics =
          platformMetrics ||
          (await PlatformMetrics.findByPk(this.dataClause.id));
        if (platformMetrics) {
          delete this.dataClause.id;
          this.dataClause.isActive = true;
          await platformMetrics.update(this.dataClause);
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
        "Error in checking unique index when creating PlatformMetrics",
        eDetail,
      );
    }

    if (!updated && !exists) {
      platformMetrics = await PlatformMetrics.create(this.dataClause);
    }

    this.dbData = platformMetrics.getData();
    this.input.platformMetrics = this.dbData;
    await this.create_childs();
  }
}

const dbCreatePlatformmetrics = async (input) => {
  const dbCreateCommand = new DbCreatePlatformmetricsCommand(input);
  return await dbCreateCommand.execute();
};

module.exports = dbCreatePlatformmetrics;
