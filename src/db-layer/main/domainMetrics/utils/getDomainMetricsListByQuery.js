const { HttpServerError, BadRequestError } = require("common");

const { DomainMetrics } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getDomainMetricsListByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const domainMetrics = await DomainMetrics.findAll({
      where: { ...query, isActive: true },
    });

    //should i add not found error or only return empty array?
    if (!domainMetrics || domainMetrics.length === 0) return [];

    //      if (!domainMetrics || domainMetrics.length === 0) {
    //      throw new NotFoundError(
    //      `DomainMetrics with the specified criteria not found`
    //  );
    //}

    return domainMetrics.map((item) => item.getData());
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingDomainMetricsListByQuery",
      err,
    );
  }
};

module.exports = getDomainMetricsListByQuery;
