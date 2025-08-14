const { HttpServerError } = require("common");

const { PlatformMetrics } = require("models");
const { Op } = require("sequelize");

const updatePlatformMetricsByIdList = async (idList, dataClause) => {
  try {
    let rowsCount = null;
    let rows = null;

    const options = {
      where: { id: { [Op.in]: idList }, isActive: true },
      returning: true,
    };

    [rowsCount, rows] = await PlatformMetrics.update(dataClause, options);
    const platformMetricsIdList = rows.map((item) => item.id);
    return platformMetricsIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenUpdatingPlatformMetricsByIdList",
      err,
    );
  }
};

module.exports = updatePlatformMetricsByIdList;
