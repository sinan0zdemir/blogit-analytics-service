const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbDeleteAnalyticseventCommand is exported from main code

describe("DbDeleteAnalyticseventCommand", () => {
  let DbDeleteAnalyticseventCommand, dbDeleteAnalyticsevent;
  let sandbox,
    AnalyticsEventStub,
    getAnalyticsEventByIdStub,
    ElasticIndexerStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AnalyticsEventStub = {};

    getAnalyticsEventByIdStub = sandbox.stub();

    ElasticIndexerStub = sandbox.stub().returns({
      deleteData: sandbox.stub().resolves(),
    });

    BaseCommandStub = class {
      constructor(input, model, instanceMode) {
        this.input = input;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.analyticsEventId || 123 };
        this.dbInstance = null;
      }

      loadHookFunctions() {}
      initOwnership() {}
      async execute() {
        await this.createQueryCacheInvalidator?.();
        await this.createDbInstance?.();
        await this.indexDataToElastic?.();
        return this.dbData;
      }
    };

    ({ DbDeleteAnalyticseventCommand, dbDeleteAnalyticsevent } = proxyquire(
      "../../../../src/db-layer/main/analyticsEvent/dbDeleteAnalyticsevent",
      {
        models: { AnalyticsEvent: AnalyticsEventStub },
        "./query-cache-classes": {
          AnalyticsEventQueryCacheInvalidator: sandbox.stub(),
        },
        "./utils/getAnalyticsEventById": getAnalyticsEventByIdStub,
        serviceCommon: { ElasticIndexer: ElasticIndexerStub },
        dbCommand: {
          DBSoftDeleteSequelizeCommand: BaseCommandStub,
        },
        common: {
          NotFoundError: class NotFoundError extends Error {
            constructor(msg) {
              super(msg);
              this.name = "NotFoundError";
            }
          },
          HttpServerError: class extends Error {
            constructor(msg, details) {
              super(msg);
              this.details = details;
            }
          },
        },
      },
    ));
  });

  afterEach(() => sandbox.restore());

  describe("constructor", () => {
    it("should set command metadata correctly", () => {
      const cmd = new DbDeleteAnalyticseventCommand({});
      expect(cmd.commandName).to.equal("dbDeleteAnalyticsevent");
      expect(cmd.objectName).to.equal("analyticsEvent");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.dbEvent).to.equal(
        "blogit-analytics-service-dbevent-analyticsevent-deleted",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer.deleteData with dbData.id", async () => {
      const cmd = new DbDeleteAnalyticseventCommand({
        session: "sess",
        requestId: "req-1",
      });
      cmd.dbData = { id: 42 };

      await cmd.indexDataToElastic();

      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledWith(ElasticIndexerStub().deleteData, 42);
    });
  });

  describe("dbDeleteAnalyticsevent", () => {
    it("should execute deletion command successfully", async () => {
      const mockInstance = { id: 10 };
      getAnalyticsEventByIdStub.resolves(mockInstance);

      const input = {
        analyticsEventId: 10,
        session: "s",
        requestId: "r",
      };

      const result = await dbDeleteAnalyticsevent(input);

      expect(result).to.deep.equal({ id: 10 });
    });
  });
  ////syncJoins() tests will be added here
});
