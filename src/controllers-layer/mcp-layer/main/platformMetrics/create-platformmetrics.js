const { CreatePlatformMetricsManager } = require("managers");
const { z } = require("zod");

const AnalyticsMcpController = require("../../AnalyticsServiceMcpController");

class CreatePlatformMetricsMcpController extends AnalyticsMcpController {
  constructor(params) {
    super("createPlatformMetrics", "createplatformmetrics", params);
    this.dataName = "platformMetrics";
    this.crudType = "create";
  }

  createApiManager() {
    return new CreatePlatformMetricsManager(this.request, "mcp");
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
      metricType: z
        .enum([])
        .describe(
          "Metric type: usersRegistered, articlesPublished, platformEarnings, payouts, engagement, health, retention.",
        ),

      periodStart: z
        .string()
        .describe("Aggregation window (day/hour/etc) UTC timestamp."),

      value: z.number().describe("Value of the metric in this period."),
    };
  }
}

module.exports = (headers) => {
  return {
    name: "createPlatformMetrics",
    description: "Create/batch upsert platform-wide metric aggregations.",
    parameters: CreatePlatformMetricsMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const createPlatformMetricsMcpController =
        new CreatePlatformMetricsMcpController(mcpParams);
      try {
        const result =
          await createPlatformMetricsMcpController.processRequest();
        //return CreatePlatformMetricsMcpController.getOutputSchema().parse(result);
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
