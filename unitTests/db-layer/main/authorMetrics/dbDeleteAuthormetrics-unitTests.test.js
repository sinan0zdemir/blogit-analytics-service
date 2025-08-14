const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbDeleteAuthormetricsCommand is exported from main code

describe("DbDeleteAuthormetricsCommand", () => {
  let DbDeleteAuthormetricsCommand, dbDeleteAuthormetrics;
  let sandbox,
    AuthorMetricsStub,
    getAuthorMetricsByIdStub,
    ElasticIndexerStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AuthorMetricsStub = {};

    getAuthorMetricsByIdStub = sandbox.stub();

    ElasticIndexerStub = sandbox.stub().returns({
      deleteData: sandbox.stub().resolves(),
    });

    BaseCommandStub = class {
      constructor(input, model, instanceMode) {
        this.input = input;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.authorMetricsId || 123 };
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

    ({ DbDeleteAuthormetricsCommand, dbDeleteAuthormetrics } = proxyquire(
      "../../../../src/db-layer/main/authorMetrics/dbDeleteAuthormetrics",
      {
        models: { AuthorMetrics: AuthorMetricsStub },
        "./query-cache-classes": {
          AuthorMetricsQueryCacheInvalidator: sandbox.stub(),
        },
        "./utils/getAuthorMetricsById": getAuthorMetricsByIdStub,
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
      const cmd = new DbDeleteAuthormetricsCommand({});
      expect(cmd.commandName).to.equal("dbDeleteAuthormetrics");
      expect(cmd.objectName).to.equal("authorMetrics");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.dbEvent).to.equal(
        "blogit-analytics-service-dbevent-authormetrics-deleted",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer.deleteData with dbData.id", async () => {
      const cmd = new DbDeleteAuthormetricsCommand({
        session: "sess",
        requestId: "req-1",
      });
      cmd.dbData = { id: 42 };

      await cmd.indexDataToElastic();

      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledWith(ElasticIndexerStub().deleteData, 42);
    });
  });

  describe("dbDeleteAuthormetrics", () => {
    it("should execute deletion command successfully", async () => {
      const mockInstance = { id: 10 };
      getAuthorMetricsByIdStub.resolves(mockInstance);

      const input = {
        authorMetricsId: 10,
        session: "s",
        requestId: "r",
      };

      const result = await dbDeleteAuthormetrics(input);

      expect(result).to.deep.equal({ id: 10 });
    });
  });
  ////syncJoins() tests will be added here
});
