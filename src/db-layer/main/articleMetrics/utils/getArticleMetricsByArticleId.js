const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { hexaLogger } = require("common");
const { ArticleMetrics } = require("models");
const { Op } = require("sequelize");

const getArticleMetricsByArticleId = async (articleId) => {
  try {
    const articleMetrics = await ArticleMetrics.findOne({
      where: {
        articleId: articleId,
        isActive: true,
      },
    });

    if (!articleMetrics) {
      return null;
    }
    return articleMetrics.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingArticleMetricsByArticleId",
      err,
    );
  }
};

module.exports = getArticleMetricsByArticleId;
