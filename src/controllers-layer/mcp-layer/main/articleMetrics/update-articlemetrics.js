const { UpdateArticleMetricsManager } = require("managers");
const { z } = require("zod");

const AnalyticsMcpController = require("../../AnalyticsServiceMcpController");

class UpdateArticleMetricsMcpController extends AnalyticsMcpController {
  constructor(params) {
    super("updateArticleMetrics", "updatearticlemetrics", params);
    this.dataName = "articleMetrics";
    this.crudType = "update";
  }

  createApiManager() {
    return new UpdateArticleMetricsManager(this.request, "mcp");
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
      accessToken: z
        .string()
        .optional()
        .describe(
          "The access token which is returned from a login request or given by user. This access token will override if there is any bearer or OAuth token in the mcp client. If not given the request will be made with the system (bearer or OAuth) token. For public routes you dont need to deifne any access token.",
        ),
      articleMetricsId: z
        .string()
        .uuid()
        .describe(
          "This id paremeter is used to select the required data object that will be updated",
        ),

      value: z
        .number()
        .optional()
        .describe("Value of the metric (count or sum of values in period)."),
    };
  }
}

module.exports = (headers) => {
  return {
    name: "updateArticleMetrics",
    description: "Update a single article metric aggregation record.",
    parameters: UpdateArticleMetricsMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const updateArticleMetricsMcpController =
        new UpdateArticleMetricsMcpController(mcpParams);
      try {
        const result = await updateArticleMetricsMcpController.processRequest();
        //return UpdateArticleMetricsMcpController.getOutputSchema().parse(result);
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
