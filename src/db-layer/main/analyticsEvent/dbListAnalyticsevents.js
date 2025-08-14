const { DBGetListSequelizeCommand } = require("dbCommand");
const { sequelize, hexaLogger } = require("common");
const { Op } = require("sequelize");
const {
  AnalyticsEvent,
  ArticleMetrics,
  AuthorMetrics,
  DomainMetrics,
  PlatformMetrics,
} = require("models");

class DbListAnalyticseventsCommand extends DBGetListSequelizeCommand {
  constructor(input) {
    super(input);
    this.commandName = "dbListAnalyticsevents";
    this.emptyResult = true;
    this.objectName = "analyticsEvents";
    this.serviceLabel = "blogit-analytics-service";
    this.input.pagination = null;
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  initOwnership(input) {
    super.initOwnership(input);
  }

  // should i add this here?

  // ask about this should i rename the whereClause to dataClause???

  async transposeResult() {
    for (const analyticsEvent of this.dbData.items) {
      // tarnspose dbData item
    }
  }

  buildIncludes(forWhereClause) {
    if (!this.input.getJoins) forWhereClause = true;
    const includes = [];
    return includes;
  }

  async getCqrsJoins(item) {
    if (AnalyticsEvent.getCqrsJoins) {
      await AnalyticsEvent.getCqrsJoins(item);
    }
  }

  async executeQuery() {
    const input = this.input;
    let options = { where: this.whereClause };
    if (input.sortBy) options.order = input.sortBy ?? [["id", "ASC"]];

    options.include = this.buildIncludes();
    if (options.include && options.include.length == 0) options.include = null;

    if (!input.getJoins) {
      options.include = null;
    }

    let analyticsEvents = null;

    const selectList = this.getSelectList();
    if (selectList && selectList.length) {
      options.attributes = selectList;
    }

    analyticsEvents = await AnalyticsEvent.findAll(options);

    return analyticsEvents;
  }
}

const dbListAnalyticsevents = (input) => {
  const dbGetListCommand = new DbListAnalyticseventsCommand(input);
  return dbGetListCommand.execute();
};

module.exports = dbListAnalyticsevents;
