const { HttpServerError, NotFoundError, BadRequestError } = require("common");

const { PlatformMetrics } = require("models");
const { Op } = require("sequelize");

const getIdListOfPlatformMetricsByField = async (
  fieldName,
  fieldValue,
  isArray,
) => {
  try {
    let isValidField = false;

    const platformMetricsProperties = [
      "id",
      "metricType",
      "periodStart",
      "value",
    ];

    isValidField = platformMetricsProperties.includes(fieldName);

    if (!isValidField) {
      throw new BadRequestError(`Invalid field name: ${fieldName}.`);
    }

    const expectedType = typeof PlatformMetrics[fieldName];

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

    let platformMetricsIdList = await PlatformMetrics.findAll(options);

    if (!platformMetricsIdList || platformMetricsIdList.length === 0) {
      throw new NotFoundError(
        `PlatformMetrics with the specified criteria not found`,
      );
    }

    platformMetricsIdList = platformMetricsIdList.map((item) => item.id);
    return platformMetricsIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingPlatformMetricsIdListByField",
      err,
    );
  }
};

module.exports = getIdListOfPlatformMetricsByField;
