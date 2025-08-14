const { HttpServerError, BadRequestError } = require("common");

const { ArticleMetrics } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getArticleMetricsByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const articleMetrics = await ArticleMetrics.findOne({
      where: { ...query, isActive: true },
    });

    if (!articleMetrics) return null;
    return articleMetrics.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingArticleMetricsByQuery",
      err,
    );
  }
};

module.exports = getArticleMetricsByQuery;
