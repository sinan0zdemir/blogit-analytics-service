const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbDeleteArticlemetricsCommand is exported from main code

describe("DbDeleteArticlemetricsCommand", () => {
  let DbDeleteArticlemetricsCommand, dbDeleteArticlemetrics;
  let sandbox,
    ArticleMetricsStub,
    getArticleMetricsByIdStub,
    ElasticIndexerStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ArticleMetricsStub = {};

    getArticleMetricsByIdStub = sandbox.stub();

    ElasticIndexerStub = sandbox.stub().returns({
      deleteData: sandbox.stub().resolves(),
    });

    BaseCommandStub = class {
      constructor(input, model, instanceMode) {
        this.input = input;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.articleMetricsId || 123 };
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

    ({ DbDeleteArticlemetricsCommand, dbDeleteArticlemetrics } = proxyquire(
      "../../../../src/db-layer/main/articleMetrics/dbDeleteArticlemetrics",
      {
        models: { ArticleMetrics: ArticleMetricsStub },
        "./query-cache-classes": {
          ArticleMetricsQueryCacheInvalidator: sandbox.stub(),
        },
        "./utils/getArticleMetricsById": getArticleMetricsByIdStub,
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
      const cmd = new DbDeleteArticlemetricsCommand({});
      expect(cmd.commandName).to.equal("dbDeleteArticlemetrics");
      expect(cmd.objectName).to.equal("articleMetrics");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.dbEvent).to.equal(
        "blogit-analytics-service-dbevent-articlemetrics-deleted",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer.deleteData with dbData.id", async () => {
      const cmd = new DbDeleteArticlemetricsCommand({
        session: "sess",
        requestId: "req-1",
      });
      cmd.dbData = { id: 42 };

      await cmd.indexDataToElastic();

      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledWith(ElasticIndexerStub().deleteData, 42);
    });
  });

  describe("dbDeleteArticlemetrics", () => {
    it("should execute deletion command successfully", async () => {
      const mockInstance = { id: 10 };
      getArticleMetricsByIdStub.resolves(mockInstance);

      const input = {
        articleMetricsId: 10,
        session: "s",
        requestId: "r",
      };

      const result = await dbDeleteArticlemetrics(input);

      expect(result).to.deep.equal({ id: 10 });
    });
  });
  ////syncJoins() tests will be added here
});
