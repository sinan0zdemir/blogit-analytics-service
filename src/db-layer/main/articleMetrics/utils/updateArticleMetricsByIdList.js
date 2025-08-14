const { HttpServerError } = require("common");

const { ArticleMetrics } = require("models");
const { Op } = require("sequelize");

const updateArticleMetricsByIdList = async (idList, dataClause) => {
  try {
    let rowsCount = null;
    let rows = null;

    const options = {
      where: { id: { [Op.in]: idList }, isActive: true },
      returning: true,
    };

    [rowsCount, rows] = await ArticleMetrics.update(dataClause, options);
    const articleMetricsIdList = rows.map((item) => item.id);
    return articleMetricsIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenUpdatingArticleMetricsByIdList",
      err,
    );
  }
};

module.exports = updateArticleMetricsByIdList;
