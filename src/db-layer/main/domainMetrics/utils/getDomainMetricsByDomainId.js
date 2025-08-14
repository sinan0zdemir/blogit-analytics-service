const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { hexaLogger } = require("common");
const { DomainMetrics } = require("models");
const { Op } = require("sequelize");

const getDomainMetricsByDomainId = async (domainId) => {
  try {
    const domainMetrics = await DomainMetrics.findOne({
      where: {
        domainId: domainId,
        isActive: true,
      },
    });

    if (!domainMetrics) {
      return null;
    }
    return domainMetrics.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingDomainMetricsByDomainId",
      err,
    );
  }
};

module.exports = getDomainMetricsByDomainId;
