const { HttpServerError, BadRequestError } = require("common");

const { ArticleMetrics } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getArticleMetricsListByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const articleMetrics = await ArticleMetrics.findAll({
      where: { ...query, isActive: true },
    });

    //should i add not found error or only return empty array?
    if (!articleMetrics || articleMetrics.length === 0) return [];

    //      if (!articleMetrics || articleMetrics.length === 0) {
    //      throw new NotFoundError(
    //      `ArticleMetrics with the specified criteria not found`
    //  );
    //}

    return articleMetrics.map((item) => item.getData());
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingArticleMetricsListByQuery",
      err,
    );
  }
};

module.exports = getArticleMetricsListByQuery;
