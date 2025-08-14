const { HttpServerError, BadRequestError } = require("common");

const { AuthorMetrics } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getAuthorMetricsByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const authorMetrics = await AuthorMetrics.findOne({
      where: { ...query, isActive: true },
    });

    if (!authorMetrics) return null;
    return authorMetrics.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingAuthorMetricsByQuery",
      err,
    );
  }
};

module.exports = getAuthorMetricsByQuery;
