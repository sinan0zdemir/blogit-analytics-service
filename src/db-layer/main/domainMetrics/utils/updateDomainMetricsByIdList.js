const { HttpServerError } = require("common");

const { DomainMetrics } = require("models");
const { Op } = require("sequelize");

const updateDomainMetricsByIdList = async (idList, dataClause) => {
  try {
    let rowsCount = null;
    let rows = null;

    const options = {
      where: { id: { [Op.in]: idList }, isActive: true },
      returning: true,
    };

    [rowsCount, rows] = await DomainMetrics.update(dataClause, options);
    const domainMetricsIdList = rows.map((item) => item.id);
    return domainMetricsIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenUpdatingDomainMetricsByIdList",
      err,
    );
  }
};

module.exports = updateDomainMetricsByIdList;
