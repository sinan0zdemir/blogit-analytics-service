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

const getAuthorMetricsAggById = async (authorMetricsId) => {
  try {
    const forWhereClause = false;
    const includes = [];

    const authorMetrics = Array.isArray(authorMetricsId)
      ? await AuthorMetrics.findAll({
          where: {
            id: { [Op.in]: authorMetricsId },
            isActive: true,
          },
          include: includes,
        })
      : await AuthorMetrics.findOne({
          where: {
            id: authorMetricsId,
            isActive: true,
          },
          include: includes,
        });

    if (!authorMetrics) {
      return null;
    }

    const authorMetricsData =
      Array.isArray(authorMetricsId) && authorMetricsId.length > 0
        ? authorMetrics.map((item) => item.getData())
        : authorMetrics.getData();
    await AuthorMetrics.getCqrsJoins(authorMetricsData);
    return authorMetricsData;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingAuthorMetricsAggById",
      err,
    );
  }
};

module.exports = getAuthorMetricsAggById;
