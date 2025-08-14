const { HttpServerError, BadRequestError } = require("common");

const { PlatformMetrics } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getPlatformMetricsListByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const platformMetrics = await PlatformMetrics.findAll({
      where: { ...query, isActive: true },
    });

    //should i add not found error or only return empty array?
    if (!platformMetrics || platformMetrics.length === 0) return [];

    //      if (!platformMetrics || platformMetrics.length === 0) {
    //      throw new NotFoundError(
    //      `PlatformMetrics with the specified criteria not found`
    //  );
    //}

    return platformMetrics.map((item) => item.getData());
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingPlatformMetricsListByQuery",
      err,
    );
  }
};

module.exports = getPlatformMetricsListByQuery;
