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

const { DBCreateSequelizeCommand } = require("dbCommand");

const { AuthorMetricsQueryCacheInvalidator } = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getAuthorMetricsById = require("./utils/getAuthorMetricsById");

class DbCreateAuthormetricsCommand extends DBCreateSequelizeCommand {
  constructor(input) {
    super(input);
    this.commandName = "dbCreateAuthormetrics";
    this.objectName = "authorMetrics";
    this.serviceLabel = "blogit-analytics-service";
    this.dbEvent = "blogit-analytics-service-dbevent-authormetrics-created";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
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

  // should i add hooksDbLayer here?

  // ask about this should i rename the whereClause to dataClause???

  async create_childs() {}

  async transposeResult() {
    // transpose dbData
  }

  async runDbCommand() {
    await super.runDbCommand();

    let authorMetrics = null;
    let whereClause = {};
    let updated = false;
    let exists = false;
    try {
      whereClause = {
        authorId: this.dataClause.authorId,
        metricType: this.dataClause.metricType,
        periodStart: this.dataClause.periodStart,
      };

      authorMetrics =
        authorMetrics || (await AuthorMetrics.findOne({ where: whereClause }));

      if (authorMetrics) {
        delete this.dataClause.id;
        this.dataClause.isActive = true;
        if (!updated) await authorMetrics.update(this.dataClause);
        updated = true;
      }

      if (!updated && this.dataClause.id && !exists) {
        authorMetrics =
          authorMetrics || (await AuthorMetrics.findByPk(this.dataClause.id));
        if (authorMetrics) {
          delete this.dataClause.id;
          this.dataClause.isActive = true;
          await authorMetrics.update(this.dataClause);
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
        "Error in checking unique index when creating AuthorMetrics",
        eDetail,
      );
    }

    if (!updated && !exists) {
      authorMetrics = await AuthorMetrics.create(this.dataClause);
    }

    this.dbData = authorMetrics.getData();
    this.input.authorMetrics = this.dbData;
    await this.create_childs();
  }
}

const dbCreateAuthormetrics = async (input) => {
  const dbCreateCommand = new DbCreateAuthormetricsCommand(input);
  return await dbCreateCommand.execute();
};

module.exports = dbCreateAuthormetrics;
