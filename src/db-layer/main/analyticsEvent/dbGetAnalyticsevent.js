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

class DbGetAnalyticseventCommand extends DBGetSequelizeCommand {
  constructor(input) {
    super(input, AnalyticsEvent);
    this.commandName = "dbGetAnalyticsevent";
    this.nullResult = false;
    this.objectName = "analyticsEvent";
    this.serviceLabel = "blogit-analytics-service";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  async getCqrsJoins(data) {
    if (AnalyticsEvent.getCqrsJoins) await AnalyticsEvent.getCqrsJoins(data);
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

const dbGetAnalyticsevent = (input) => {
  input.id = input.analyticsEventId;
  const dbGetCommand = new DbGetAnalyticseventCommand(input);
  return dbGetCommand.execute();
};

module.exports = dbGetAnalyticsevent;
