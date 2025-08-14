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

const getArticleMetricsAggById = async (articleMetricsId) => {
  try {
    const forWhereClause = false;
    const includes = [];

    const articleMetrics = Array.isArray(articleMetricsId)
      ? await ArticleMetrics.findAll({
          where: {
            id: { [Op.in]: articleMetricsId },
            isActive: true,
          },
          include: includes,
        })
      : await ArticleMetrics.findOne({
          where: {
            id: articleMetricsId,
            isActive: true,
          },
          include: includes,
        });

    if (!articleMetrics) {
      return null;
    }

    const articleMetricsData =
      Array.isArray(articleMetricsId) && articleMetricsId.length > 0
        ? articleMetrics.map((item) => item.getData())
        : articleMetrics.getData();
    await ArticleMetrics.getCqrsJoins(articleMetricsData);
    return articleMetricsData;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingArticleMetricsAggById",
      err,
    );
  }
};

module.exports = getArticleMetricsAggById;
