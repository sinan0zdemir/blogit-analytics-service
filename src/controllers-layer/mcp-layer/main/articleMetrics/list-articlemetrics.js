const { ListArticleMetricsManager } = require("managers");
const { z } = require("zod");

const AnalyticsMcpController = require("../../AnalyticsServiceMcpController");

class ListArticleMetricsMcpController extends AnalyticsMcpController {
  constructor(params) {
    super("listArticleMetrics", "listarticlemetrics", params);
    this.dataName = "articleMetricses";
    this.crudType = "getList";
  }

  createApiManager() {
    return new ListArticleMetricsManager(this.request, "mcp");
  }

  static getOutputSchema() {
    return z
      .object({
        status: z.string(),
        articleMetricses: z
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
    name: "listArticleMetrics",
    description:
      "List/search article metric aggregations by article, metricType, periodStart range.",
    parameters: ListArticleMetricsMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const listArticleMetricsMcpController =
        new ListArticleMetricsMcpController(mcpParams);
      try {
        const result = await listArticleMetricsMcpController.processRequest();
        //return ListArticleMetricsMcpController.getOutputSchema().parse(result);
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
