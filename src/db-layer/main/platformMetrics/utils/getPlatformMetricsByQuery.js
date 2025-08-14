const { HttpServerError, BadRequestError } = require("common");

const { PlatformMetrics } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getPlatformMetricsByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const platformMetrics = await PlatformMetrics.findOne({
      where: { ...query, isActive: true },
    });

    if (!platformMetrics) return null;
    return platformMetrics.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingPlatformMetricsByQuery",
      err,
    );
  }
};

module.exports = getPlatformMetricsByQuery;
