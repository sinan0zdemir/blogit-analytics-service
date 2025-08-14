const { HttpServerError, BadRequestError } = require("common");

const { AnalyticsEvent } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getAnalyticsEventByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const analyticsEvent = await AnalyticsEvent.findOne({
      where: { ...query, isActive: true },
    });

    if (!analyticsEvent) return null;
    return analyticsEvent.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingAnalyticsEventByQuery",
      err,
    );
  }
};

module.exports = getAnalyticsEventByQuery;
