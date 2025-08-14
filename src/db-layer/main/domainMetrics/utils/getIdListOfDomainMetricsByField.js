const { HttpServerError, NotFoundError, BadRequestError } = require("common");

const { DomainMetrics } = require("models");
const { Op } = require("sequelize");

const getIdListOfDomainMetricsByField = async (
  fieldName,
  fieldValue,
  isArray,
) => {
  try {
    let isValidField = false;

    const domainMetricsProperties = [
      "id",
      "domainId",
      "metricType",
      "periodStart",
      "value",
    ];

    isValidField = domainMetricsProperties.includes(fieldName);

    if (!isValidField) {
      throw new BadRequestError(`Invalid field name: ${fieldName}.`);
    }

    const expectedType = typeof DomainMetrics[fieldName];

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

    let domainMetricsIdList = await DomainMetrics.findAll(options);

    if (!domainMetricsIdList || domainMetricsIdList.length === 0) {
      throw new NotFoundError(
        `DomainMetrics with the specified criteria not found`,
      );
    }

    domainMetricsIdList = domainMetricsIdList.map((item) => item.id);
    return domainMetricsIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingDomainMetricsIdListByField",
      err,
    );
  }
};

module.exports = getIdListOfDomainMetricsByField;
