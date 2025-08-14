const { HttpServerError, BadRequestError } = require("common");

const { AnalyticsEvent } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getAnalyticsEventListByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const analyticsEvent = await AnalyticsEvent.findAll({
      where: { ...query, isActive: true },
    });

    //should i add not found error or only return empty array?
    if (!analyticsEvent || analyticsEvent.length === 0) return [];

    //      if (!analyticsEvent || analyticsEvent.length === 0) {
    //      throw new NotFoundError(
    //      `AnalyticsEvent with the specified criteria not found`
    //  );
    //}

    return analyticsEvent.map((item) => item.getData());
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingAnalyticsEventListByQuery",
      err,
    );
  }
};

module.exports = getAnalyticsEventListByQuery;
