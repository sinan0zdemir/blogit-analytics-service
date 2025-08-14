const { HttpServerError } = require("common");

let { PlatformMetrics } = require("models");
const { hexaLogger } = require("common");
const { Op } = require("sequelize");

const getPlatformMetricsById = async (platformMetricsId) => {
  try {
    const platformMetrics = Array.isArray(platformMetricsId)
      ? await PlatformMetrics.findAll({
          where: {
            id: { [Op.in]: platformMetricsId },
            isActive: true,
          },
        })
      : await PlatformMetrics.findOne({
          where: {
            id: platformMetricsId,
            isActive: true,
          },
        });

    if (!platformMetrics) {
      return null;
    }
    return Array.isArray(platformMetricsId)
      ? platformMetrics.map((item) => item.getData())
      : platformMetrics.getData();
  } catch (err) {
    console.log(err);
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingPlatformMetricsById",
      err,
    );
  }
};

module.exports = getPlatformMetricsById;
