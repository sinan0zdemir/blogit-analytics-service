const { ListDomainMetricsManager } = require("managers");
const { z } = require("zod");

const AnalyticsMcpController = require("../../AnalyticsServiceMcpController");

class ListDomainMetricsMcpController extends AnalyticsMcpController {
  constructor(params) {
    super("listDomainMetrics", "listdomainmetrics", params);
    this.dataName = "domainMetricses";
    this.crudType = "getList";
  }

  createApiManager() {
    return new ListDomainMetricsManager(this.request, "mcp");
  }

  static getOutputSchema() {
    return z
      .object({
        status: z.string(),
        domainMetricses: z
          .object({
            id: z
              .string()
              .uuid()
              .describe("The unique primary key of the data object as UUID"),
            domainId: z
              .string()
              .uuid()
              .describe("ID of the domain (community)."),
            metricType: z
              .enum([
                "articles",
                "members",
                "earnings",
                "payouts",
                "engagement",
              ])
              .describe(
                "Metric type: articles, members, earnings, payouts, engagement.",
              ),
            periodStart: z
              .string()
              .describe("Aggregation window (day/hour/etc) UTC timestamp."),
            value: z
              .number()
              .describe("Value of the metric (count or sum in period)."),
            isActive: z
              .boolean()
              .describe(
                "The active status of the data object to manage soft delete. False when deleted.",
              ),
          })
          .describe(
            "Aggregated, time-bucketed per-domain (community) analytics: article count, membership, engagement, earnings, etc.",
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
    name: "listDomainMetrics",
    description:
      "List/search domain metric aggregations by domain, metricType, periodStart range.",
    parameters: ListDomainMetricsMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const listDomainMetricsMcpController = new ListDomainMetricsMcpController(
        mcpParams,
      );
      try {
        const result = await listDomainMetricsMcpController.processRequest();
        //return ListDomainMetricsMcpController.getOutputSchema().parse(result);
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
