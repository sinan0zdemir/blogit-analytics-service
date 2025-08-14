const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbCreatePlatformmetricsCommand is exported from main code
describe("DbCreatePlatformmetricsCommand", () => {
  let DbCreatePlatformmetricsCommand, dbCreatePlatformmetrics;
  let sandbox,
    PlatformMetricsStub,
    ElasticIndexerStub,
    getPlatformMetricsByIdStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    PlatformMetricsStub = {
      findByPk: sandbox.stub(),
      create: sandbox.stub(),
    };

    getPlatformMetricsByIdStub = sandbox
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

    ({ DbCreatePlatformmetricsCommand, dbCreatePlatformmetrics } = proxyquire(
      "../../../../src/db-layer/main/platformMetrics/dbCreatePlatformmetrics",
      {
        models: { PlatformMetrics: PlatformMetricsStub },
        serviceCommon: { ElasticIndexer: ElasticIndexerStub },
        "./utils/getPlatformMetricsById": getPlatformMetricsByIdStub,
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
      const cmd = new DbCreatePlatformmetricsCommand({});
      expect(cmd.commandName).to.equal("dbCreatePlatformmetrics");
      expect(cmd.objectName).to.equal("platformMetrics");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.dbEvent).to.equal(
        "blogit-analytics-service-dbevent-platformmetrics-created",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call getPlatformMetricsById and indexData", async () => {
      const cmd = new DbCreatePlatformmetricsCommand({
        session: "session-id",
        requestId: "req-123",
      });
      cmd.dbData = { id: 1 };

      await cmd.indexDataToElastic();

      sinon.assert.calledWith(getPlatformMetricsByIdStub, 1);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });
  });

  /* describe("runDbCommand", () => {
    

    it("should update existing platformMetrics if found by unique index", async () => {
      const updateStub = sandbox.stub().resolves();
      const mockplatformMetrics = { update: updateStub, getData: () => ({ id: 2 }) };

      PlatformMetricsStub.findOne = sandbox.stub().resolves(mockplatformMetrics);
      PlatformMetricsStub.findByPk = sandbox.stub().resolves(null);

      const input = {
        dataClause: {
          
          metricType: "metricType_value",
          
          periodStart: "periodStart_value",
          
          name: "updated"
        },
        checkoutResult: {}
      };

      const cmd = new DbCreatePlatformmetricsCommand(input);
      await cmd.runDbCommand();

      expect(input.platformMetrics).to.deep.equal({ id: 2 });
      sinon.assert.calledOnce(updateStub);
    });

    it("should create new platformMetrics if no unique match is found", async () => {
      PlatformMetricsStub.findOne = sandbox.stub().resolves(null);
      PlatformMetricsStub.findByPk = sandbox.stub().resolves(null);
      PlatformMetricsStub.create.resolves({
        getData: () => ({ id: 5, name: "new" }),
      });

      const input = {
        dataClause: {
          
          metricType: "metricType_value",
          
          periodStart: "periodStart_value",
          
          name: "new"
        }
      };

      const cmd = new DbCreatePlatformmetricsCommand(input);
      await cmd.runDbCommand();

      expect(input.platformMetrics).to.deep.equal({ id: 5, name: "new" });
      sinon.assert.calledOnce(PlatformMetricsStub.create);
    });

    it("should throw HttpServerError on Sequelize update failure", async () => {
      PlatformMetricsStub.findByPk.rejects(new Error("Update failed"));

      const input = {
        dataClause: { id: 3 },
        checkoutResult: {},
      };

      const cmd = new DbCreatePlatformmetricsCommand(input);

      try {
        await cmd.runDbCommand();
        throw new Error("Should have thrown");
      } catch (err) {
        expect(err).to.be.instanceOf(Error);
        expect(err.message).to.include("Error in checking unique index");
      }
    });
  });*/ //// go back to fix

  describe("dbCreatePlatformmetrics", () => {
    it("should execute successfully and return dbData", async () => {
      PlatformMetricsStub.create.resolves({ getData: () => ({ id: 9 }) });

      const input = { dataClause: { name: "platformMetrics" } };
      const result = await dbCreatePlatformmetrics(input);

      expect(result).to.deep.equal({ id: 9 });
    });
  });
});
