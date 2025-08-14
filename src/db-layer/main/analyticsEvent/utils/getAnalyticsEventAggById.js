const { HttpServerError, NotFoundError } = require("common");
const { hexaLogger } = require("common");

const {
  AnalyticsEvent,
  ArticleMetrics,
  AuthorMetrics,
  DomainMetrics,
  PlatformMetrics,
} = require("models");
const { Op } = require("sequelize");

const getAnalyticsEventAggById = async (analyticsEventId) => {
  try {
    const forWhereClause = false;
    const includes = [];

    const analyticsEvent = Array.isArray(analyticsEventId)
      ? await AnalyticsEvent.findAll({
          where: {
            id: { [Op.in]: analyticsEventId },
            isActive: true,
          },
          include: includes,
        })
      : await AnalyticsEvent.findOne({
          where: {
            id: analyticsEventId,
            isActive: true,
          },
          include: includes,
        });

    if (!analyticsEvent) {
      return null;
    }

    const analyticsEventData =
      Array.isArray(analyticsEventId) && analyticsEventId.length > 0
        ? analyticsEvent.map((item) => item.getData())
        : analyticsEvent.getData();
    await AnalyticsEvent.getCqrsJoins(analyticsEventData);
    return analyticsEventData;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingAnalyticsEventAggById",
      err,
    );
  }
};

module.exports = getAnalyticsEventAggById;
