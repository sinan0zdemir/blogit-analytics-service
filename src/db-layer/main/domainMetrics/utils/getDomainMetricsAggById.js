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

const getDomainMetricsAggById = async (domainMetricsId) => {
  try {
    const forWhereClause = false;
    const includes = [];

    const domainMetrics = Array.isArray(domainMetricsId)
      ? await DomainMetrics.findAll({
          where: {
            id: { [Op.in]: domainMetricsId },
            isActive: true,
          },
          include: includes,
        })
      : await DomainMetrics.findOne({
          where: {
            id: domainMetricsId,
            isActive: true,
          },
          include: includes,
        });

    if (!domainMetrics) {
      return null;
    }

    const domainMetricsData =
      Array.isArray(domainMetricsId) && domainMetricsId.length > 0
        ? domainMetrics.map((item) => item.getData())
        : domainMetrics.getData();
    await DomainMetrics.getCqrsJoins(domainMetricsData);
    return domainMetricsData;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingDomainMetricsAggById",
      err,
    );
  }
};

module.exports = getDomainMetricsAggById;
