const { HttpServerError } = require("common");

let { AnalyticsEvent } = require("models");
const { hexaLogger } = require("common");
const { Op } = require("sequelize");

const getAnalyticsEventById = async (analyticsEventId) => {
  try {
    const analyticsEvent = Array.isArray(analyticsEventId)
      ? await AnalyticsEvent.findAll({
          where: {
            id: { [Op.in]: analyticsEventId },
            isActive: true,
          },
        })
      : await AnalyticsEvent.findOne({
          where: {
            id: analyticsEventId,
            isActive: true,
          },
        });

    if (!analyticsEvent) {
      return null;
    }
    return Array.isArray(analyticsEventId)
      ? analyticsEvent.map((item) => item.getData())
      : analyticsEvent.getData();
  } catch (err) {
    console.log(err);
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingAnalyticsEventById",
      err,
    );
  }
};

module.exports = getAnalyticsEventById;
