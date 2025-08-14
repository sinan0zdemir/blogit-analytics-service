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

class DbGetArticlemetricsCommand extends DBGetSequelizeCommand {
  constructor(input) {
    super(input, ArticleMetrics);
    this.commandName = "dbGetArticlemetrics";
    this.nullResult = false;
    this.objectName = "articleMetrics";
    this.serviceLabel = "blogit-analytics-service";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  async getCqrsJoins(data) {
    if (ArticleMetrics.getCqrsJoins) await ArticleMetrics.getCqrsJoins(data);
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

const dbGetArticlemetrics = (input) => {
  input.id = input.articleMetricsId;
  const dbGetCommand = new DbGetArticlemetricsCommand(input);
  return dbGetCommand.execute();
};

module.exports = dbGetArticlemetrics;
