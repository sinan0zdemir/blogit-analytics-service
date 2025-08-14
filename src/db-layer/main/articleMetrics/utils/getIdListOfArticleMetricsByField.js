const { HttpServerError, NotFoundError, BadRequestError } = require("common");

const { ArticleMetrics } = require("models");
const { Op } = require("sequelize");

const getIdListOfArticleMetricsByField = async (
  fieldName,
  fieldValue,
  isArray,
) => {
  try {
    let isValidField = false;

    const articleMetricsProperties = [
      "id",
      "articleId",
      "metricType",
      "periodStart",
      "value",
    ];

    isValidField = articleMetricsProperties.includes(fieldName);

    if (!isValidField) {
      throw new BadRequestError(`Invalid field name: ${fieldName}.`);
    }

    const expectedType = typeof ArticleMetrics[fieldName];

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

    let articleMetricsIdList = await ArticleMetrics.findAll(options);

    if (!articleMetricsIdList || articleMetricsIdList.length === 0) {
      throw new NotFoundError(
        `ArticleMetrics with the specified criteria not found`,
      );
    }

    articleMetricsIdList = articleMetricsIdList.map((item) => item.id);
    return articleMetricsIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingArticleMetricsIdListByField",
      err,
    );
  }
};

module.exports = getIdListOfArticleMetricsByField;
