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

class DbGetAuthormetricsCommand extends DBGetSequelizeCommand {
  constructor(input) {
    super(input, AuthorMetrics);
    this.commandName = "dbGetAuthormetrics";
    this.nullResult = false;
    this.objectName = "authorMetrics";
    this.serviceLabel = "blogit-analytics-service";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  async getCqrsJoins(data) {
    if (AuthorMetrics.getCqrsJoins) await AuthorMetrics.getCqrsJoins(data);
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

const dbGetAuthormetrics = (input) => {
  input.id = input.authorMetricsId;
  const dbGetCommand = new DbGetAuthormetricsCommand(input);
  return dbGetCommand.execute();
};

module.exports = dbGetAuthormetrics;
