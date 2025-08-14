const { HttpServerError } = require("common");

let { AuthorMetrics } = require("models");
const { hexaLogger } = require("common");
const { Op } = require("sequelize");

const getAuthorMetricsById = async (authorMetricsId) => {
  try {
    const authorMetrics = Array.isArray(authorMetricsId)
      ? await AuthorMetrics.findAll({
          where: {
            id: { [Op.in]: authorMetricsId },
            isActive: true,
          },
        })
      : await AuthorMetrics.findOne({
          where: {
            id: authorMetricsId,
            isActive: true,
          },
        });

    if (!authorMetrics) {
      return null;
    }
    return Array.isArray(authorMetricsId)
      ? authorMetrics.map((item) => item.getData())
      : authorMetrics.getData();
  } catch (err) {
    console.log(err);
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingAuthorMetricsById",
      err,
    );
  }
};

module.exports = getAuthorMetricsById;
