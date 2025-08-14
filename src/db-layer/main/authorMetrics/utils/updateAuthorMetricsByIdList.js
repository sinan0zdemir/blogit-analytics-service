const { HttpServerError } = require("common");

const { AuthorMetrics } = require("models");
const { Op } = require("sequelize");

const updateAuthorMetricsByIdList = async (idList, dataClause) => {
  try {
    let rowsCount = null;
    let rows = null;

    const options = {
      where: { id: { [Op.in]: idList }, isActive: true },
      returning: true,
    };

    [rowsCount, rows] = await AuthorMetrics.update(dataClause, options);
    const authorMetricsIdList = rows.map((item) => item.id);
    return authorMetricsIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenUpdatingAuthorMetricsByIdList",
      err,
    );
  }
};

module.exports = updateAuthorMetricsByIdList;
