const { CreateDomainMetricsManager } = require("managers");
const { z } = require("zod");

const AnalyticsMcpController = require("../../AnalyticsServiceMcpController");

class CreateDomainMetricsMcpController extends AnalyticsMcpController {
  constructor(params) {
    super("createDomainMetrics", "createdomainmetrics", params);
    this.dataName = "domainMetrics";
    this.crudType = "create";
  }

  createApiManager() {
    return new CreateDomainMetricsManager(this.request, "mcp");
  }

  static getOutputSchema() {
    return z
      .object({
        status: z.string(),
        domainMetrics: z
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
          ),
      })
      .describe("The response object of the crud route");
  }

  static getInputScheme() {
    return {
      domainId: z.string().uuid().describe("ID of the domain (community)."),

      metricType: z
        .enum([])
        .describe(
          "Metric type: articles, members, earnings, payouts, engagement.",
        ),

      periodStart: z
        .string()
        .describe("Aggregation window (day/hour/etc) UTC timestamp."),

      value: z
        .number()
        .describe("Value of the metric (count or sum in period)."),
    };
  }
}

module.exports = (headers) => {
  return {
    name: "createDomainMetrics",
    description: "Create/batch upsert domain metric aggregations.",
    parameters: CreateDomainMetricsMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const createDomainMetricsMcpController =
        new CreateDomainMetricsMcpController(mcpParams);
      try {
        const result = await createDomainMetricsMcpController.processRequest();
        //return CreateDomainMetricsMcpController.getOutputSchema().parse(result);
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
