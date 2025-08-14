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

class DbGetPlatformmetricsCommand extends DBGetSequelizeCommand {
  constructor(input) {
    super(input, PlatformMetrics);
    this.commandName = "dbGetPlatformmetrics";
    this.nullResult = false;
    this.objectName = "platformMetrics";
    this.serviceLabel = "blogit-analytics-service";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  async getCqrsJoins(data) {
    if (PlatformMetrics.getCqrsJoins) await PlatformMetrics.getCqrsJoins(data);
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

const dbGetPlatformmetrics = (input) => {
  input.id = input.platformMetricsId;
  const dbGetCommand = new DbGetPlatformmetricsCommand(input);
  return dbGetCommand.execute();
};

module.exports = dbGetPlatformmetrics;
