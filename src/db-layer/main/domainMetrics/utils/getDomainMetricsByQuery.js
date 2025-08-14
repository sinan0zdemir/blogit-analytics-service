const { HttpServerError, BadRequestError } = require("common");

const { DomainMetrics } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getDomainMetricsByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const domainMetrics = await DomainMetrics.findOne({
      where: { ...query, isActive: true },
    });

    if (!domainMetrics) return null;
    return domainMetrics.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingDomainMetricsByQuery",
      err,
    );
  }
};

module.exports = getDomainMetricsByQuery;
