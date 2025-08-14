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

const getPlatformMetricsAggById = async (platformMetricsId) => {
  try {
    const forWhereClause = false;
    const includes = [];

    const platformMetrics = Array.isArray(platformMetricsId)
      ? await PlatformMetrics.findAll({
          where: {
            id: { [Op.in]: platformMetricsId },
            isActive: true,
          },
          include: includes,
        })
      : await PlatformMetrics.findOne({
          where: {
            id: platformMetricsId,
            isActive: true,
          },
          include: includes,
        });

    if (!platformMetrics) {
      return null;
    }

    const platformMetricsData =
      Array.isArray(platformMetricsId) && platformMetricsId.length > 0
        ? platformMetrics.map((item) => item.getData())
        : platformMetrics.getData();
    await PlatformMetrics.getCqrsJoins(platformMetricsData);
    return platformMetricsData;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingPlatformMetricsAggById",
      err,
    );
  }
};

module.exports = getPlatformMetricsAggById;
