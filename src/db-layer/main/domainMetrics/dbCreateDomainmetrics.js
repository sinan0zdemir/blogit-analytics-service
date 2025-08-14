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

const { DBCreateSequelizeCommand } = require("dbCommand");

const { DomainMetricsQueryCacheInvalidator } = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getDomainMetricsById = require("./utils/getDomainMetricsById");

class DbCreateDomainmetricsCommand extends DBCreateSequelizeCommand {
  constructor(input) {
    super(input);
    this.commandName = "dbCreateDomainmetrics";
    this.objectName = "domainMetrics";
    this.serviceLabel = "blogit-analytics-service";
    this.dbEvent = "blogit-analytics-service-dbevent-domainmetrics-created";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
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
    const dbData = await getDomainMetricsById(this.dbData.id);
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

    let domainMetrics = null;
    let whereClause = {};
    let updated = false;
    let exists = false;
    try {
      whereClause = {
        domainId: this.dataClause.domainId,
        metricType: this.dataClause.metricType,
        periodStart: this.dataClause.periodStart,
      };

      domainMetrics =
        domainMetrics || (await DomainMetrics.findOne({ where: whereClause }));

      if (domainMetrics) {
        delete this.dataClause.id;
        this.dataClause.isActive = true;
        if (!updated) await domainMetrics.update(this.dataClause);
        updated = true;
      }

      if (!updated && this.dataClause.id && !exists) {
        domainMetrics =
          domainMetrics || (await DomainMetrics.findByPk(this.dataClause.id));
        if (domainMetrics) {
          delete this.dataClause.id;
          this.dataClause.isActive = true;
          await domainMetrics.update(this.dataClause);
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
        "Error in checking unique index when creating DomainMetrics",
        eDetail,
      );
    }

    if (!updated && !exists) {
      domainMetrics = await DomainMetrics.create(this.dataClause);
    }

    this.dbData = domainMetrics.getData();
    this.input.domainMetrics = this.dbData;
    await this.create_childs();
  }
}

const dbCreateDomainmetrics = async (input) => {
  const dbCreateCommand = new DbCreateDomainmetricsCommand(input);
  return await dbCreateCommand.execute();
};

module.exports = dbCreateDomainmetrics;
