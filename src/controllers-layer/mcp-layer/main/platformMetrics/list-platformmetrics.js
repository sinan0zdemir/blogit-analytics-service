const { ListPlatformMetricsManager } = require("managers");
const { z } = require("zod");

const AnalyticsMcpController = require("../../AnalyticsServiceMcpController");

class ListPlatformMetricsMcpController extends AnalyticsMcpController {
  constructor(params) {
    super("listPlatformMetrics", "listplatformmetrics", params);
    this.dataName = "platformMetricses";
    this.crudType = "getList";
  }

  createApiManager() {
    return new ListPlatformMetricsManager(this.request, "mcp");
  }

  static getOutputSchema() {
    return z
      .object({
        status: z.string(),
        platformMetricses: z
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
          )
          .array(),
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
    };
  }
}

module.exports = (headers) => {
  return {
    name: "listPlatformMetrics",
    description:
      "List/search platform metric aggregations by metric type and periodStart.",
    parameters: ListPlatformMetricsMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const listPlatformMetricsMcpController =
        new ListPlatformMetricsMcpController(mcpParams);
      try {
        const result = await listPlatformMetricsMcpController.processRequest();
        //return ListPlatformMetricsMcpController.getOutputSchema().parse(result);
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
