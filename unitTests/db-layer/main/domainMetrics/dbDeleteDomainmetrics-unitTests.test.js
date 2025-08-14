const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbDeleteDomainmetricsCommand is exported from main code

describe("DbDeleteDomainmetricsCommand", () => {
  let DbDeleteDomainmetricsCommand, dbDeleteDomainmetrics;
  let sandbox,
    DomainMetricsStub,
    getDomainMetricsByIdStub,
    ElasticIndexerStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    DomainMetricsStub = {};

    getDomainMetricsByIdStub = sandbox.stub();

    ElasticIndexerStub = sandbox.stub().returns({
      deleteData: sandbox.stub().resolves(),
    });

    BaseCommandStub = class {
      constructor(input, model, instanceMode) {
        this.input = input;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.domainMetricsId || 123 };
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

    ({ DbDeleteDomainmetricsCommand, dbDeleteDomainmetrics } = proxyquire(
      "../../../../src/db-layer/main/domainMetrics/dbDeleteDomainmetrics",
      {
        models: { DomainMetrics: DomainMetricsStub },
        "./query-cache-classes": {
          DomainMetricsQueryCacheInvalidator: sandbox.stub(),
        },
        "./utils/getDomainMetricsById": getDomainMetricsByIdStub,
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
      const cmd = new DbDeleteDomainmetricsCommand({});
      expect(cmd.commandName).to.equal("dbDeleteDomainmetrics");
      expect(cmd.objectName).to.equal("domainMetrics");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.dbEvent).to.equal(
        "blogit-analytics-service-dbevent-domainmetrics-deleted",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer.deleteData with dbData.id", async () => {
      const cmd = new DbDeleteDomainmetricsCommand({
        session: "sess",
        requestId: "req-1",
      });
      cmd.dbData = { id: 42 };

      await cmd.indexDataToElastic();

      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledWith(ElasticIndexerStub().deleteData, 42);
    });
  });

  describe("dbDeleteDomainmetrics", () => {
    it("should execute deletion command successfully", async () => {
      const mockInstance = { id: 10 };
      getDomainMetricsByIdStub.resolves(mockInstance);

      const input = {
        domainMetricsId: 10,
        session: "s",
        requestId: "r",
      };

      const result = await dbDeleteDomainmetrics(input);

      expect(result).to.deep.equal({ id: 10 });
    });
  });
  ////syncJoins() tests will be added here
});
