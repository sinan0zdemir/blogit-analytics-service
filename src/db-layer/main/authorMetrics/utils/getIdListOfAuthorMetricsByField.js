const { HttpServerError, NotFoundError, BadRequestError } = require("common");

const { AuthorMetrics } = require("models");
const { Op } = require("sequelize");

const getIdListOfAuthorMetricsByField = async (
  fieldName,
  fieldValue,
  isArray,
) => {
  try {
    let isValidField = false;

    const authorMetricsProperties = [
      "id",
      "authorId",
      "metricType",
      "periodStart",
      "value",
    ];

    isValidField = authorMetricsProperties.includes(fieldName);

    if (!isValidField) {
      throw new BadRequestError(`Invalid field name: ${fieldName}.`);
    }

    const expectedType = typeof AuthorMetrics[fieldName];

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

    let authorMetricsIdList = await AuthorMetrics.findAll(options);

    if (!authorMetricsIdList || authorMetricsIdList.length === 0) {
      throw new NotFoundError(
        `AuthorMetrics with the specified criteria not found`,
      );
    }

    authorMetricsIdList = authorMetricsIdList.map((item) => item.id);
    return authorMetricsIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingAuthorMetricsIdListByField",
      err,
    );
  }
};

module.exports = getIdListOfAuthorMetricsByField;
