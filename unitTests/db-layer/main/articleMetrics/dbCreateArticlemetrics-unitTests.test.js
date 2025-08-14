const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbCreateArticlemetricsCommand is exported from main code
describe("DbCreateArticlemetricsCommand", () => {
  let DbCreateArticlemetricsCommand, dbCreateArticlemetrics;
  let sandbox,
    ArticleMetricsStub,
    ElasticIndexerStub,
    getArticleMetricsByIdStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ArticleMetricsStub = {
      findByPk: sandbox.stub(),
      create: sandbox.stub(),
    };

    getArticleMetricsByIdStub = sandbox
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

    ({ DbCreateArticlemetricsCommand, dbCreateArticlemetrics } = proxyquire(
      "../../../../src/db-layer/main/articleMetrics/dbCreateArticlemetrics",
      {
        models: { ArticleMetrics: ArticleMetricsStub },
        serviceCommon: { ElasticIndexer: ElasticIndexerStub },
        "./utils/getArticleMetricsById": getArticleMetricsByIdStub,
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
      const cmd = new DbCreateArticlemetricsCommand({});
      expect(cmd.commandName).to.equal("dbCreateArticlemetrics");
      expect(cmd.objectName).to.equal("articleMetrics");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.dbEvent).to.equal(
        "blogit-analytics-service-dbevent-articlemetrics-created",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call getArticleMetricsById and indexData", async () => {
      const cmd = new DbCreateArticlemetricsCommand({
        session: "session-id",
        requestId: "req-123",
      });
      cmd.dbData = { id: 1 };

      await cmd.indexDataToElastic();

      sinon.assert.calledWith(getArticleMetricsByIdStub, 1);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });
  });

  /* describe("runDbCommand", () => {
    

    it("should update existing articleMetrics if found by unique index", async () => {
      const updateStub = sandbox.stub().resolves();
      const mockarticleMetrics = { update: updateStub, getData: () => ({ id: 2 }) };

      ArticleMetricsStub.findOne = sandbox.stub().resolves(mockarticleMetrics);
      ArticleMetricsStub.findByPk = sandbox.stub().resolves(null);

      const input = {
        dataClause: {
          
          articleId: "articleId_value",
          
          metricType: "metricType_value",
          
          periodStart: "periodStart_value",
          
          name: "updated"
        },
        checkoutResult: {}
      };

      const cmd = new DbCreateArticlemetricsCommand(input);
      await cmd.runDbCommand();

      expect(input.articleMetrics).to.deep.equal({ id: 2 });
      sinon.assert.calledOnce(updateStub);
    });

    it("should create new articleMetrics if no unique match is found", async () => {
      ArticleMetricsStub.findOne = sandbox.stub().resolves(null);
      ArticleMetricsStub.findByPk = sandbox.stub().resolves(null);
      ArticleMetricsStub.create.resolves({
        getData: () => ({ id: 5, name: "new" }),
      });

      const input = {
        dataClause: {
          
          articleId: "articleId_value",
          
          metricType: "metricType_value",
          
          periodStart: "periodStart_value",
          
          name: "new"
        }
      };

      const cmd = new DbCreateArticlemetricsCommand(input);
      await cmd.runDbCommand();

      expect(input.articleMetrics).to.deep.equal({ id: 5, name: "new" });
      sinon.assert.calledOnce(ArticleMetricsStub.create);
    });

    it("should throw HttpServerError on Sequelize update failure", async () => {
      ArticleMetricsStub.findByPk.rejects(new Error("Update failed"));

      const input = {
        dataClause: { id: 3 },
        checkoutResult: {},
      };

      const cmd = new DbCreateArticlemetricsCommand(input);

      try {
        await cmd.runDbCommand();
        throw new Error("Should have thrown");
      } catch (err) {
        expect(err).to.be.instanceOf(Error);
        expect(err.message).to.include("Error in checking unique index");
      }
    });
  });*/ //// go back to fix

  describe("dbCreateArticlemetrics", () => {
    it("should execute successfully and return dbData", async () => {
      ArticleMetricsStub.create.resolves({ getData: () => ({ id: 9 }) });

      const input = { dataClause: { name: "articleMetrics" } };
      const result = await dbCreateArticlemetrics(input);

      expect(result).to.deep.equal({ id: 9 });
    });
  });
});
