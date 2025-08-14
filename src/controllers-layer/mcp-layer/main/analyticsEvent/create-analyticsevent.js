
const {CreateAnalyticsEventManager} = require('managers');
const {z} = require("zod");

const AnalyticsMcpController = require('../../AnalyticsServiceMcpController');

class CreateAnalyticsEventMcpController extends AnalyticsMcpController {
  constructor(params) {
    super("createAnalyticsEvent", "createanalyticsevent",params);
    this.dataName = 'analyticsEvent';
    this.crudType = "create";
  }

  createApiManager() {
    return new CreateAnalyticsEventManager(this.request,"mcp");
  }

  static getOutputSchema() {
   return z.object({
      status: z.string(),
      analyticsEvent: z.object({
      id:z.string().uuid().describe('The unique primary key of the data object as UUID'),eventType: z.enum(['view','like','purchase','payout','comment','bookmark','follow','refund','earn','moderation','login','register','stripeEvent','other']).describe("Type of event (view, like, purchase, payout, comment, moderation, etc)."),entityType: z.enum(['article','author','domain','platform','user','comment','payout','order','earning','moderation','other']).optional().nullable().describe("Type of the entity involved in event (article, author, domain, platform, comment, payout, etc)."),entityId: z.string().uuid().optional().nullable().describe("ID of the entity referenced (articleId, domainId, userId etc, as per entityType)."),userId: z.string().uuid().optional().nullable().describe("ID of user who performed the event/action."),eventTimestamp: z.string().describe("UTC timestamp for when the event occurred (may differ from createdAt, which is ingest time)."),details: z.object().optional().nullable().describe("Flexible JSON object/log with event-specific details (e.g., {"amount": 10, "articleTitle": "...", "platformModule": "monetization"})."),isActive: z.boolean().describe('The active status of the data object to manage soft delete. False when deleted.'),
    }).describe("Raw analytics event log ingested from platform event streams (view, like, purchase, engagement, moderation, etc). Enables replayable, auditable analytics and metrics rollup."),
    }).describe("The response object of the crud route");
  }

 static getInputScheme() {
    return {
                            eventType : z.enum([]).describe("Type of event (view, like, purchase, payout, comment, moderation, etc)."),
             
                    entityType : z.enum([]).optional().describe("Type of the entity involved in event (article, author, domain, platform, comment, payout, etc)."),
             
                    entityId : z.string().uuid().optional().describe("ID of the entity referenced (articleId, domainId, userId etc, as per entityType)."),
             
                    userId : z.string().uuid().optional().describe("ID of user who performed the event/action."),
             
                    eventTimestamp : z.string().describe("UTC timestamp for when the event occurred (may differ from createdAt, which is ingest time)."),
             
                     details : z.object({
                     }).optional().describe("Flexible JSON object/log with event-specific details (e.g., {"amount": 10, "articleTitle": "...", "platformModule": "monetization"})."),
         
             
         }
  }

}

module.exports = (headers) => {
return {
  name: "createAnalyticsEvent",
  description: "Ingest a new analytics event (raw event log). Used by pipeline/event consumers.",
  parameters: CreateAnalyticsEventMcpController.getInputScheme(),
  controller:  async (mcpParams) => {
    mcpParams.headers =  headers;
  const createAnalyticsEventMcpController =  new CreateAnalyticsEventMcpController(mcpParams);
  try {
    const result = await createAnalyticsEventMcpController.processRequest();
    //return CreateAnalyticsEventMcpController.getOutputSchema().parse(result);  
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



