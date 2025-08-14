const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { hexaLogger } = require("common");
const { AuthorMetrics } = require("models");
const { Op } = require("sequelize");

const getAuthorMetricsByAuthorId = async (authorId) => {
  try {
    const authorMetrics = await AuthorMetrics.findOne({
      where: {
        authorId: authorId,
        isActive: true,
      },
    });

    if (!authorMetrics) {
      return null;
    }
    return authorMetrics.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingAuthorMetricsByAuthorId",
      err,
    );
  }
};

module.exports = getAuthorMetricsByAuthorId;
