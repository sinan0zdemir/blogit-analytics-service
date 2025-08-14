const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbCreateAuthormetricsCommand is exported from main code
describe("DbCreateAuthormetricsCommand", () => {
  let DbCreateAuthormetricsCommand, dbCreateAuthormetrics;
  let sandbox,
    AuthorMetricsStub,
    ElasticIndexerStub,
    getAuthorMetricsByIdStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AuthorMetricsStub = {
      findByPk: sandbox.stub(),
      create: sandbox.stub(),
    };

    getAuthorMetricsByIdStub = sandbox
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

    ({ DbCreateAuthormetricsCommand, dbCreateAuthormetrics } = proxyquire(
      "../../../../src/db-layer/main/authorMetrics/dbCreateAuthormetrics",
      {
        models: { AuthorMetrics: AuthorMetricsStub },
        serviceCommon: { ElasticIndexer: ElasticIndexerStub },
        "./utils/getAuthorMetricsById": getAuthorMetricsByIdStub,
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
      const cmd = new DbCreateAuthormetricsCommand({});
      expect(cmd.commandName).to.equal("dbCreateAuthormetrics");
      expect(cmd.objectName).to.equal("authorMetrics");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.dbEvent).to.equal(
        "blogit-analytics-service-dbevent-authormetrics-created",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call getAuthorMetricsById and indexData", async () => {
      const cmd = new DbCreateAuthormetricsCommand({
        session: "session-id",
        requestId: "req-123",
      });
      cmd.dbData = { id: 1 };

      await cmd.indexDataToElastic();

      sinon.assert.calledWith(getAuthorMetricsByIdStub, 1);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });
  });

  /* describe("runDbCommand", () => {
    

    it("should update existing authorMetrics if found by unique index", async () => {
      const updateStub = sandbox.stub().resolves();
      const mockauthorMetrics = { update: updateStub, getData: () => ({ id: 2 }) };

      AuthorMetricsStub.findOne = sandbox.stub().resolves(mockauthorMetrics);
      AuthorMetricsStub.findByPk = sandbox.stub().resolves(null);

      const input = {
        dataClause: {
          
          authorId: "authorId_value",
          
          metricType: "metricType_value",
          
          periodStart: "periodStart_value",
          
          name: "updated"
        },
        checkoutResult: {}
      };

      const cmd = new DbCreateAuthormetricsCommand(input);
      await cmd.runDbCommand();

      expect(input.authorMetrics).to.deep.equal({ id: 2 });
      sinon.assert.calledOnce(updateStub);
    });

    it("should create new authorMetrics if no unique match is found", async () => {
      AuthorMetricsStub.findOne = sandbox.stub().resolves(null);
      AuthorMetricsStub.findByPk = sandbox.stub().resolves(null);
      AuthorMetricsStub.create.resolves({
        getData: () => ({ id: 5, name: "new" }),
      });

      const input = {
        dataClause: {
          
          authorId: "authorId_value",
          
          metricType: "metricType_value",
          
          periodStart: "periodStart_value",
          
          name: "new"
        }
      };

      const cmd = new DbCreateAuthormetricsCommand(input);
      await cmd.runDbCommand();

      expect(input.authorMetrics).to.deep.equal({ id: 5, name: "new" });
      sinon.assert.calledOnce(AuthorMetricsStub.create);
    });

    it("should throw HttpServerError on Sequelize update failure", async () => {
      AuthorMetricsStub.findByPk.rejects(new Error("Update failed"));

      const input = {
        dataClause: { id: 3 },
        checkoutResult: {},
      };

      const cmd = new DbCreateAuthormetricsCommand(input);

      try {
        await cmd.runDbCommand();
        throw new Error("Should have thrown");
      } catch (err) {
        expect(err).to.be.instanceOf(Error);
        expect(err.message).to.include("Error in checking unique index");
      }
    });
  });*/ //// go back to fix

  describe("dbCreateAuthormetrics", () => {
    it("should execute successfully and return dbData", async () => {
      AuthorMetricsStub.create.resolves({ getData: () => ({ id: 9 }) });

      const input = { dataClause: { name: "authorMetrics" } };
      const result = await dbCreateAuthormetrics(input);

      expect(result).to.deep.equal({ id: 9 });
    });
  });
});
