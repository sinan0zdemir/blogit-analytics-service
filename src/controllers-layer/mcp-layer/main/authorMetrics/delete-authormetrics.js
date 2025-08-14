const { DeleteAuthorMetricsManager } = require("managers");
const { z } = require("zod");

const AnalyticsMcpController = require("../../AnalyticsServiceMcpController");

class DeleteAuthorMetricsMcpController extends AnalyticsMcpController {
  constructor(params) {
    super("deleteAuthorMetrics", "deleteauthormetrics", params);
    this.dataName = "authorMetrics";
    this.crudType = "delete";
  }

  createApiManager() {
    return new DeleteAuthorMetricsManager(this.request, "mcp");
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
      accessToken: z
        .string()
        .optional()
        .describe(
          "The access token which is returned from a login request or given by user. This access token will override if there is any bearer or OAuth token in the mcp client. If not given the request will be made with the system (bearer or OAuth) token. For public routes you dont need to deifne any access token.",
        ),
      authorMetricsId: z
        .string()
        .uuid()
        .describe(
          "This id paremeter is used to select the required data object that will be deleted",
        ),
    };
  }
}

module.exports = (headers) => {
  return {
    name: "deleteAuthorMetrics",
    description: "Delete an author metrics aggregation record.",
    parameters: DeleteAuthorMetricsMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const deleteAuthorMetricsMcpController =
        new DeleteAuthorMetricsMcpController(mcpParams);
      try {
        const result = await deleteAuthorMetricsMcpController.processRequest();
        //return DeleteAuthorMetricsMcpController.getOutputSchema().parse(result);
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
