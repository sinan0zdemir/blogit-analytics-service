const { UpdatePlatformMetricsManager } = require("managers");
const { z } = require("zod");

const AnalyticsMcpController = require("../../AnalyticsServiceMcpController");

class UpdatePlatformMetricsMcpController extends AnalyticsMcpController {
  constructor(params) {
    super("updatePlatformMetrics", "updateplatformmetrics", params);
    this.dataName = "platformMetrics";
    this.crudType = "update";
  }

  createApiManager() {
    return new UpdatePlatformMetricsManager(this.request, "mcp");
  }

  static getOutputSchema() {
    return z
      .object({
        status: z.string(),
        platformMetrics: z
          .object({
            id: z
              .string()
              .uuid()
              .describe("The unique primary key of the data object as UUID"),
            metricType: z
              .enum([
                "usersRegistered",
                "articlesPublished",
                "platformEarnings",
                "payouts",
                "activeUsers",
                "engagement",
                "health",
                "retention",
                "complianceEvents",
              ])
              .describe(
                "Metric type: usersRegistered, articlesPublished, platformEarnings, payouts, engagement, health, retention.",
              ),
            periodStart: z
              .string()
              .describe("Aggregation window (day/hour/etc) UTC timestamp."),
            value: z.number().describe("Value of the metric in this period."),
            isActive: z
              .boolean()
              .describe(
                "The active status of the data object to manage soft delete. False when deleted.",
              ),
          })
          .describe(
            "Aggregated, time-bucketed platform-wide metrics for the entire publishing ecosystem: user registrations, earnings, payouts, active users, etc.",
          ),
      })
      .describe("The response object of the crud route");
  }

  static getInputScheme() {
    return {
      accessToken: z
        .string()
        .optional()
        .describe(
          "The access token which is returned from a login request or given by user. This access token will override if there is any bearer or OAuth token in the mcp client. If not given the request will be made with the system (bearer or OAuth) token. For public routes you dont need to deifne any access token.",
        ),
      platformMetricsId: z
        .string()
        .uuid()
        .describe(
          "This id paremeter is used to select the required data object that will be updated",
        ),

      value: z
        .number()
        .optional()
        .describe("Value of the metric in this period."),
    };
  }
}

module.exports = (headers) => {
  return {
    name: "updatePlatformMetrics",
    description: "Update single platform metric aggregation record.",
    parameters: UpdatePlatformMetricsMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const updatePlatformMetricsMcpController =
        new UpdatePlatformMetricsMcpController(mcpParams);
      try {
        const result =
          await updatePlatformMetricsMcpController.processRequest();
        //return UpdatePlatformMetricsMcpController.getOutputSchema().parse(result);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result),
            },
          ],
        };
      } catch (err) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Error: ${err.message}`,
            },
          ],
        };
      }
    },
  };
};
