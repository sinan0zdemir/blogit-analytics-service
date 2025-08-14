const { HttpServerError } = require("common");

const { AnalyticsEvent } = require("models");
const { Op } = require("sequelize");

const updateAnalyticsEventByIdList = async (idList, dataClause) => {
  try {
    let rowsCount = null;
    let rows = null;

    const options = {
      where: { id: { [Op.in]: idList }, isActive: true },
      returning: true,
    };

    [rowsCount, rows] = await AnalyticsEvent.update(dataClause, options);
    const analyticsEventIdList = rows.map((item) => item.id);
    return analyticsEventIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenUpdatingAnalyticsEventByIdList",
      err,
    );
  }
};

module.exports = updateAnalyticsEventByIdList;
