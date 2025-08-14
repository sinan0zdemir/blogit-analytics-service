const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { hexaLogger } = require("common");
const { AnalyticsEvent } = require("models");
const { Op } = require("sequelize");

const getAnalyticsEventByEntityId = async (entityId) => {
  try {
    const analyticsEvent = await AnalyticsEvent.findOne({
      where: {
        entityId: entityId,
        isActive: true,
      },
    });

    if (!analyticsEvent) {
      return null;
    }
    return analyticsEvent.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingAnalyticsEventByEntityId",
      err,
    );
  }
};

module.exports = getAnalyticsEventByEntityId;
