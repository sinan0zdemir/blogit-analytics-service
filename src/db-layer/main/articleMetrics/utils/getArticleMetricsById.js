const { HttpServerError } = require("common");

let { ArticleMetrics } = require("models");
const { hexaLogger } = require("common");
const { Op } = require("sequelize");

const getArticleMetricsById = async (articleMetricsId) => {
  try {
    const articleMetrics = Array.isArray(articleMetricsId)
      ? await ArticleMetrics.findAll({
          where: {
            id: { [Op.in]: articleMetricsId },
            isActive: true,
          },
        })
      : await ArticleMetrics.findOne({
          where: {
            id: articleMetricsId,
            isActive: true,
          },
        });

    if (!articleMetrics) {
      return null;
    }
    return Array.isArray(articleMetricsId)
      ? articleMetrics.map((item) => item.getData())
      : articleMetrics.getData();
  } catch (err) {
    console.log(err);
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingArticleMetricsById",
      err,
    );
  }
};

module.exports = getArticleMetricsById;
