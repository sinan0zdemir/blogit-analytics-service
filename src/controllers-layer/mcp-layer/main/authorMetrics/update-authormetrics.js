const { UpdateAuthorMetricsManager } = require("managers");
const { z } = require("zod");

const AnalyticsMcpController = require("../../AnalyticsServiceMcpController");

class UpdateAuthorMetricsMcpController extends AnalyticsMcpController {
  constructor(params) {
    super("updateAuthorMetrics", "updateauthormetrics", params);
    this.dataName = "authorMetrics";
    this.crudType = "update";
  }

  createApiManager() {
    return new UpdateAuthorMetricsManager(this.request, "mcp");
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
          "This id paremeter is used to select the required data object that will be updated",
        ),

      value: z
        .number()
        .optional()
        .describe("Value of the metric (count/sum in period)."),
    };
  }
}

module.exports = (headers) => {
  return {
    name: "updateAuthorMetrics",
    description: "Update a single author metric aggregation record.",
    parameters: UpdateAuthorMetricsMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const updateAuthorMetricsMcpController =
        new UpdateAuthorMetricsMcpController(mcpParams);
      try {
        const result = await updateAuthorMetricsMcpController.processRequest();
        //return UpdateAuthorMetricsMcpController.getOutputSchema().parse(result);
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
