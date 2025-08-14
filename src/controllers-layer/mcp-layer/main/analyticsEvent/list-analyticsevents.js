
const {ListAnalyticsEventsManager} = require('managers');
const {z} = require("zod");

const AnalyticsMcpController = require('../../AnalyticsServiceMcpController');

class ListAnalyticsEventsMcpController extends AnalyticsMcpController {
  constructor(params) {
    super("listAnalyticsEvents", "listanalyticsevents",params);
    this.dataName = 'analyticsEvents';
    this.crudType = "getList";
  }

  createApiManager() {
    return new ListAnalyticsEventsManager(this.request,"mcp");
  }

  static getOutputSchema() {
   return z.object({
      status: z.string(),
      analyticsEvents: z.object({
      id:z.string().uuid().describe('The unique primary key of the data object as UUID'),eventType: z.enum(['view','like','purchase','payout','comment','bookmark','follow','refund','earn','moderation','login','register','stripeEvent','other']).describe("Type of event (view, like, purchase, payout, comment, moderation, etc)."),entityType: z.enum(['article','author','domain','platform','user','comment','payout','order','earning','moderation','other']).optional().nullable().describe("Type of the entity involved in event (article, author, domain, platform, comment, payout, etc)."),entityId: z.string().uuid().optional().nullable().describe("ID of the entity referenced (articleId, domainId, userId etc, as per entityType)."),userId: z.string().uuid().optional().nullable().describe("ID of user who performed the event/action."),eventTimestamp: z.string().describe("UTC timestamp for when the event occurred (may differ from createdAt, which is ingest time)."),details: z.object().optional().nullable().describe("Flexible JSON object/log with event-specific details (e.g., {"amount": 10, "articleTitle": "...", "platformModule": "monetization"})."),isActive: z.boolean().describe('The active status of the data object to manage soft delete. False when deleted.'),
    }).describe("Raw analytics event log ingested from platform event streams (view, like, purchase, engagement, moderation, etc). Enables replayable, auditable analytics and metrics rollup.").array(),
    }).describe("The response object of the crud route");
  }

 static getInputScheme() {
    return {
        
    accessToken : z.string().optional().describe("The access token which is returned from a login request or given by user. This access token will override if there is any bearer or OAuth token in the mcp client. If not given the request will be made with the system (bearer or OAuth) token. For public routes you dont need to deifne any access token."),
             }
  }

}

module.exports = (headers) => {
return {
  name: "listAnalyticsEvents",
  description: "List/search analytics events with filtering for event type, entity, user, and time window.",
  parameters: ListAnalyticsEventsMcpController.getInputScheme(),
  controller:  async (mcpParams) => {
    mcpParams.headers =  headers;
  const listAnalyticsEventsMcpController =  new ListAnalyticsEventsMcpController(mcpParams);
  try {
    const result = await listAnalyticsEventsMcpController.processRequest();
    //return ListAnalyticsEventsMcpController.getOutputSchema().parse(result);  
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result)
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
}
}

}



