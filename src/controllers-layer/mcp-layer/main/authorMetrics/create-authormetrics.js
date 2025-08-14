const { CreateAuthorMetricsManager } = require("managers");
const { z } = require("zod");

const AnalyticsMcpController = require("../../AnalyticsServiceMcpController");

class CreateAuthorMetricsMcpController extends AnalyticsMcpController {
  constructor(params) {
    super("createAuthorMetrics", "createauthormetrics", params);
    this.dataName = "authorMetrics";
    this.crudType = "create";
  }

  createApiManager() {
    return new CreateAuthorMetricsManager(this.request, "mcp");
  }

  static getOutputSchema() {
    return z
      .object({
        status: z.string(),
        authorMetrics: z
          .object({
            id: z
              .string()
              .uuid()
              .describe("The unique primary key of the data object as UUID"),
            authorId: z.string().uuid().describe("ID of the author/user."),
            metricType: z
              .enum([
                "articlesPublished",
                "articleViews",
                "followers",
                "earnings",
                "payouts",
              ])
              .describe(
                "Metric type: articlesPublished, articleViews, followers, earnings, payouts, etc.",
              ),
            periodStart: z
              .string()
              .describe("Start timestamp of aggregation interval in UTC."),
            value: z
              .number()
              .describe("Value of the metric (count/sum in period)."),
            isActive: z
              .boolean()
              .describe(
                "The active status of the data object to manage soft delete. False when deleted.",
              ),
          })
          .describe(
            "Aggregated, time-bucketed per-author (user) metrics: articles published, views, followers, earnings, etc.",
          ),
      })
      .describe("The response object of the crud route");
  }

  static getInputScheme() {
    return {
      authorId: z.string().uuid().describe("ID of the author/user."),

      metricType: z
        .enum([])
        .describe(
          "Metric type: articlesPublished, articleViews, followers, earnings, payouts, etc.",
        ),

      periodStart: z
        .string()
        .describe("Start timestamp of aggregation interval in UTC."),

      value: z.number().describe("Value of the metric (count/sum in period)."),
    };
  }
}

module.exports = (headers) => {
  return {
    name: "createAuthorMetrics",
    description: "Create/batch upsert for author metrics aggregation.",
    parameters: CreateAuthorMetricsMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const createAuthorMetricsMcpController =
        new CreateAuthorMetricsMcpController(mcpParams);
      try {
        const result = await createAuthorMetricsMcpController.processRequest();
        //return CreateAuthorMetricsMcpController.getOutputSchema().parse(result);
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
