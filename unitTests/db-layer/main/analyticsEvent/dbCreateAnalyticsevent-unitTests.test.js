const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbCreateAnalyticseventCommand is exported from main code
describe("DbCreateAnalyticseventCommand", () => {
  let DbCreateAnalyticseventCommand, dbCreateAnalyticsevent;
  let sandbox,
    AnalyticsEventStub,
    ElasticIndexerStub,
    getAnalyticsEventByIdStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AnalyticsEventStub = {
      findByPk: sandbox.stub(),
      create: sandbox.stub(),
    };

    getAnalyticsEventByIdStub = sandbox
      .stub()
      .resolves({ id: 1, name: "Mock Client" });

    ElasticIndexerStub = sandbox.stub().returns({
      indexData: sandbox.stub().resolves(),
    });

    BaseCommandStub = class {
      constructor(input) {
        this.input = input;
        this.dataClause = input.dataClause || {};
        this.session = input.session;
        this.requestId = input.requestId;
        this.dbData = { id: 9 };
      }

      async runDbCommand() {}
      async execute() {
        return this.dbData;
      }
      loadHookFunctions() {}
      createEntityCacher() {}
      normalizeSequalizeOps(w) {
        return w;
      }
      createQueryCacheInvalidator() {}
    };

    ({ DbCreateAnalyticseventCommand, dbCreateAnalyticsevent } = proxyquire(
      "../../../../src/db-layer/main/analyticsEvent/dbCreateAnalyticsevent",
      {
        models: { AnalyticsEvent: AnalyticsEventStub },
        serviceCommon: { ElasticIndexer: ElasticIndexerStub },
        "./utils/getAnalyticsEventById": getAnalyticsEventByIdStub,
        dbCommand: { DBCreateSequelizeCommand: BaseCommandStub },
        "./query-cache-classes": {
          ClientQueryCacheInvalidator: sandbox.stub(),
        },
        common: {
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
    it("should assign initial properties", () => {
      const cmd = new DbCreateAnalyticseventCommand({});
      expect(cmd.commandName).to.equal("dbCreateAnalyticsevent");
      expect(cmd.objectName).to.equal("analyticsEvent");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.dbEvent).to.equal(
        "blogit-analytics-service-dbevent-analyticsevent-created",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call getAnalyticsEventById and indexData", async () => {
      const cmd = new DbCreateAnalyticseventCommand({
        session: "session-id",
        requestId: "req-123",
      });
      cmd.dbData = { id: 1 };

      await cmd.indexDataToElastic();

      sinon.assert.calledWith(getAnalyticsEventByIdStub, 1);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });
  });

  /* describe("runDbCommand", () => {
    

    it("should update existing analyticsEvent if found by unique index", async () => {
      const updateStub = sandbox.stub().resolves();
      const mockanalyticsEvent = { update: updateStub, getData: () => ({ id: 2 }) };

      AnalyticsEventStub.findOne = sandbox.stub().resolves(mockanalyticsEvent);
      AnalyticsEventStub.findByPk = sandbox.stub().resolves(null);

      const input = {
        dataClause: {
          
          eventType: "eventType_value",
          
          entityId: "entityId_value",
          
          eventTimestamp: "eventTimestamp_value",
          
          name: "updated"
        },
        checkoutResult: {}
      };

      const cmd = new DbCreateAnalyticseventCommand(input);
      await cmd.runDbCommand();

      expect(input.analyticsEvent).to.deep.equal({ id: 2 });
      sinon.assert.calledOnce(updateStub);
    });

    it("should create new analyticsEvent if no unique match is found", async () => {
      AnalyticsEventStub.findOne = sandbox.stub().resolves(null);
      AnalyticsEventStub.findByPk = sandbox.stub().resolves(null);
      AnalyticsEventStub.create.resolves({
        getData: () => ({ id: 5, name: "new" }),
      });

      const input = {
        dataClause: {
          
          eventType: "eventType_value",
          
          entityId: "entityId_value",
          
          eventTimestamp: "eventTimestamp_value",
          
          name: "new"
        }
      };

      const cmd = new DbCreateAnalyticseventCommand(input);
      await cmd.runDbCommand();

      expect(input.analyticsEvent).to.deep.equal({ id: 5, name: "new" });
      sinon.assert.calledOnce(AnalyticsEventStub.create);
    });

    it("should throw HttpServerError on Sequelize update failure", async () => {
      AnalyticsEventStub.findByPk.rejects(new Error("Update failed"));

      const input = {
        dataClause: { id: 3 },
        checkoutResult: {},
      };

      const cmd = new DbCreateAnalyticseventCommand(input);

      try {
        await cmd.runDbCommand();
        throw new Error("Should have thrown");
      } catch (err) {
        expect(err).to.be.instanceOf(Error);
        expect(err.message).to.include("Error in checking unique index");
      }
    });
  });*/ //// go back to fix

  describe("dbCreateAnalyticsevent", () => {
    it("should execute successfully and return dbData", async () => {
      AnalyticsEventStub.create.resolves({ getData: () => ({ id: 9 }) });

      const input = { dataClause: { name: "analyticsEvent" } };
      const result = await dbCreateAnalyticsevent(input);

      expect(result).to.deep.equal({ id: 9 });
    });
  });
});
