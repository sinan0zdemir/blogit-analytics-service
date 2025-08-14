const { CreateArticleMetricsManager } = require("managers");
const { z } = require("zod");

const AnalyticsMcpController = require("../../AnalyticsServiceMcpController");

class CreateArticleMetricsMcpController extends AnalyticsMcpController {
  constructor(params) {
    super("createArticleMetrics", "createarticlemetrics", params);
    this.dataName = "articleMetrics";
    this.crudType = "create";
  }

  createApiManager() {
    return new CreateArticleMetricsManager(this.request, "mcp");
  }

  static getOutputSchema() {
    return z
      .object({
        status: z.string(),
        articleMetrics: z
          .object({
            id: z
              .string()
              .uuid()
              .describe("The unique primary key of the data object as UUID"),
            articleId: z.string().uuid().describe("ID of the article."),
            metricType: z
              .enum([
                "views",
                "likes",
                "comments",
                "bookmarks",
                "earnings",
                "payouts",
                "readSeconds",
              ])
              .describe(
                "Metric type: view, like, comment, revenue, earning, payout, bookmark, readTime, etc.",
              ),
            periodStart: z
              .string()
              .describe(
                "Start timestamp of aggregation interval (e.g. day/hour/month) in UTC.",
              ),
            value: z
              .number()
              .describe(
                "Value of the metric (count or sum of values in period).",
              ),
            isActive: z
              .boolean()
              .describe(
                "The active status of the data object to manage soft delete. False when deleted.",
              ),
          })
          .describe(
            "Aggregated, time-bucketed metric/log table for per-article analytics (e.g., daily views, likes, comments, earnings, revenue, etc).",
          ),
      })
      .describe("The response object of the crud route");
  }

  static getInputScheme() {
    return {
      articleId: z.string().uuid().describe("ID of the article."),

      metricType: z
        .enum([])
        .describe(
          "Metric type: view, like, comment, revenue, earning, payout, bookmark, readTime, etc.",
        ),

      periodStart: z
        .string()
        .describe(
          "Start timestamp of aggregation interval (e.g. day/hour/month) in UTC.",
        ),

      value: z
        .number()
        .describe("Value of the metric (count or sum of values in period)."),
    };
  }
}

module.exports = (headers) => {
  return {
    name: "createArticleMetrics",
    description: "Create (or batch upsert) article metrics aggregation.",
    parameters: CreateArticleMetricsMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const createArticleMetricsMcpController =
        new CreateArticleMetricsMcpController(mcpParams);
      try {
        const result = await createArticleMetricsMcpController.processRequest();
        //return CreateArticleMetricsMcpController.getOutputSchema().parse(result);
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
