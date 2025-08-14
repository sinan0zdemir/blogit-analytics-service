const { HttpServerError, NotFoundError, BadRequestError } = require("common");

const { AnalyticsEvent } = require("models");
const { Op } = require("sequelize");

const getIdListOfAnalyticsEventByField = async (
  fieldName,
  fieldValue,
  isArray,
) => {
  try {
    let isValidField = false;

    const analyticsEventProperties = [
      "id",
      "eventType",
      "entityType",
      "entityId",
      "userId",
      "eventTimestamp",
      "details",
    ];

    isValidField = analyticsEventProperties.includes(fieldName);

    if (!isValidField) {
      throw new BadRequestError(`Invalid field name: ${fieldName}.`);
    }

    const expectedType = typeof AnalyticsEvent[fieldName];

    if (typeof fieldValue !== expectedType) {
      throw new BadRequestError(
        `Invalid field value type for ${fieldName}. Expected ${expectedType}.`,
      );
    }

    const options = {
      where: isArray
        ? { [fieldName]: { [Op.contains]: [fieldValue] }, isActive: true }
        : { [fieldName]: fieldValue, isActive: true },
      attributes: ["id"],
    };

    let analyticsEventIdList = await AnalyticsEvent.findAll(options);

    if (!analyticsEventIdList || analyticsEventIdList.length === 0) {
      throw new NotFoundError(
        `AnalyticsEvent with the specified criteria not found`,
      );
    }

    analyticsEventIdList = analyticsEventIdList.map((item) => item.id);
    return analyticsEventIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingAnalyticsEventIdListByField",
      err,
    );
  }
};

module.exports = getIdListOfAnalyticsEventByField;
