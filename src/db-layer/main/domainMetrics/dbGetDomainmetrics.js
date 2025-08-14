const { sequelize } = require("common");
const { Op } = require("sequelize");
const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { hexaLogger } = require("common");

const {
  AnalyticsEvent,
  ArticleMetrics,
  AuthorMetrics,
  DomainMetrics,
  PlatformMetrics,
} = require("models");

const { DBGetSequelizeCommand } = require("dbCommand");

class DbGetDomainmetricsCommand extends DBGetSequelizeCommand {
  constructor(input) {
    super(input, DomainMetrics);
    this.commandName = "dbGetDomainmetrics";
    this.nullResult = false;
    this.objectName = "domainMetrics";
    this.serviceLabel = "blogit-analytics-service";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  async getCqrsJoins(data) {
    if (DomainMetrics.getCqrsJoins) await DomainMetrics.getCqrsJoins(data);
  }

  initOwnership(input) {
    super.initOwnership(input);
  }

  async checkEntityOwnership(entity) {
    return true;
  }

  async transposeResult() {
    // transpose dbData
  }

  buildIncludes(forWhereClause) {
    if (!this.input.getJoins) forWhereClause = true;
    const includes = [];
    return includes;
  }
}

const dbGetDomainmetrics = (input) => {
  input.id = input.domainMetricsId;
  const dbGetCommand = new DbGetDomainmetricsCommand(input);
  return dbGetCommand.execute();
};

module.exports = dbGetDomainmetrics;
