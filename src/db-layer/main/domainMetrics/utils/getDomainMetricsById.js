const { HttpServerError } = require("common");

let { DomainMetrics } = require("models");
const { hexaLogger } = require("common");
const { Op } = require("sequelize");

const getDomainMetricsById = async (domainMetricsId) => {
  try {
    const domainMetrics = Array.isArray(domainMetricsId)
      ? await DomainMetrics.findAll({
          where: {
            id: { [Op.in]: domainMetricsId },
            isActive: true,
          },
        })
      : await DomainMetrics.findOne({
          where: {
            id: domainMetricsId,
            isActive: true,
          },
        });

    if (!domainMetrics) {
      return null;
    }
    return Array.isArray(domainMetricsId)
      ? domainMetrics.map((item) => item.getData())
      : domainMetrics.getData();
  } catch (err) {
    console.log(err);
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingDomainMetricsById",
      err,
    );
  }
};

module.exports = getDomainMetricsById;
