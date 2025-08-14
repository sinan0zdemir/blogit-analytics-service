const { HttpServerError, BadRequestError } = require("common");

const { AuthorMetrics } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getAuthorMetricsListByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const authorMetrics = await AuthorMetrics.findAll({
      where: { ...query, isActive: true },
    });

    //should i add not found error or only return empty array?
    if (!authorMetrics || authorMetrics.length === 0) return [];

    //      if (!authorMetrics || authorMetrics.length === 0) {
    //      throw new NotFoundError(
    //      `AuthorMetrics with the specified criteria not found`
    //  );
    //}

    return authorMetrics.map((item) => item.getData());
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingAuthorMetricsListByQuery",
      err,
    );
  }
};

module.exports = getAuthorMetricsListByQuery;
