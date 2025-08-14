const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbDeletePlatformmetricsCommand is exported from main code

describe("DbDeletePlatformmetricsCommand", () => {
  let DbDeletePlatformmetricsCommand, dbDeletePlatformmetrics;
  let sandbox,
    PlatformMetricsStub,
    getPlatformMetricsByIdStub,
    ElasticIndexerStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    PlatformMetricsStub = {};

    getPlatformMetricsByIdStub = sandbox.stub();

    ElasticIndexerStub = sandbox.stub().returns({
      deleteData: sandbox.stub().resolves(),
    });

    BaseCommandStub = class {
      constructor(input, model, instanceMode) {
        this.input = input;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.platformMetricsId || 123 };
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

    ({ DbDeletePlatformmetricsCommand, dbDeletePlatformmetrics } = proxyquire(
      "../../../../src/db-layer/main/platformMetrics/dbDeletePlatformmetrics",
      {
        models: { PlatformMetrics: PlatformMetricsStub },
        "./query-cache-classes": {
          PlatformMetricsQueryCacheInvalidator: sandbox.stub(),
        },
        "./utils/getPlatformMetricsById": getPlatformMetricsByIdStub,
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
      const cmd = new DbDeletePlatformmetricsCommand({});
      expect(cmd.commandName).to.equal("dbDeletePlatformmetrics");
      expect(cmd.objectName).to.equal("platformMetrics");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.dbEvent).to.equal(
        "blogit-analytics-service-dbevent-platformmetrics-deleted",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer.deleteData with dbData.id", async () => {
      const cmd = new DbDeletePlatformmetricsCommand({
        session: "sess",
        requestId: "req-1",
      });
      cmd.dbData = { id: 42 };

      await cmd.indexDataToElastic();

      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledWith(ElasticIndexerStub().deleteData, 42);
    });
  });

  describe("dbDeletePlatformmetrics", () => {
    it("should execute deletion command successfully", async () => {
      const mockInstance = { id: 10 };
      getPlatformMetricsByIdStub.resolves(mockInstance);

      const input = {
        platformMetricsId: 10,
        session: "s",
        requestId: "r",
      };

      const result = await dbDeletePlatformmetrics(input);

      expect(result).to.deep.equal({ id: 10 });
    });
  });
  ////syncJoins() tests will be added here
});
