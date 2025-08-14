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

const { DBCreateSequelizeCommand } = require("dbCommand");

const {
  ArticleMetricsQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getArticleMetricsById = require("./utils/getArticleMetricsById");

class DbCreateArticlemetricsCommand extends DBCreateSequelizeCommand {
  constructor(input) {
    super(input);
    this.commandName = "dbCreateArticlemetrics";
    this.objectName = "articleMetrics";
    this.serviceLabel = "blogit-analytics-service";
    this.dbEvent = "blogit-analytics-service-dbevent-articlemetrics-created";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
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

  // should i add hooksDbLayer here?

  // ask about this should i rename the whereClause to dataClause???

  async create_childs() {}

  async transposeResult() {
    // transpose dbData
  }

  async runDbCommand() {
    await super.runDbCommand();

    let articleMetrics = null;
    let whereClause = {};
    let updated = false;
    let exists = false;
    try {
      whereClause = {
        articleId: this.dataClause.articleId,
        metricType: this.dataClause.metricType,
        periodStart: this.dataClause.periodStart,
      };

      articleMetrics =
        articleMetrics ||
        (await ArticleMetrics.findOne({ where: whereClause }));

      if (articleMetrics) {
        delete this.dataClause.id;
        this.dataClause.isActive = true;
        if (!updated) await articleMetrics.update(this.dataClause);
        updated = true;
      }

      if (!updated && this.dataClause.id && !exists) {
        articleMetrics =
          articleMetrics || (await ArticleMetrics.findByPk(this.dataClause.id));
        if (articleMetrics) {
          delete this.dataClause.id;
          this.dataClause.isActive = true;
          await articleMetrics.update(this.dataClause);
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
        "Error in checking unique index when creating ArticleMetrics",
        eDetail,
      );
    }

    if (!updated && !exists) {
      articleMetrics = await ArticleMetrics.create(this.dataClause);
    }

    this.dbData = articleMetrics.getData();
    this.input.articleMetrics = this.dbData;
    await this.create_childs();
  }
}

const dbCreateArticlemetrics = async (input) => {
  const dbCreateCommand = new DbCreateArticlemetricsCommand(input);
  return await dbCreateCommand.execute();
};

module.exports = dbCreateArticlemetrics;
