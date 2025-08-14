const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbCreateDomainmetricsCommand is exported from main code
describe("DbCreateDomainmetricsCommand", () => {
  let DbCreateDomainmetricsCommand, dbCreateDomainmetrics;
  let sandbox,
    DomainMetricsStub,
    ElasticIndexerStub,
    getDomainMetricsByIdStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    DomainMetricsStub = {
      findByPk: sandbox.stub(),
      create: sandbox.stub(),
    };

    getDomainMetricsByIdStub = sandbox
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

    ({ DbCreateDomainmetricsCommand, dbCreateDomainmetrics } = proxyquire(
      "../../../../src/db-layer/main/domainMetrics/dbCreateDomainmetrics",
      {
        models: { DomainMetrics: DomainMetricsStub },
        serviceCommon: { ElasticIndexer: ElasticIndexerStub },
        "./utils/getDomainMetricsById": getDomainMetricsByIdStub,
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
      const cmd = new DbCreateDomainmetricsCommand({});
      expect(cmd.commandName).to.equal("dbCreateDomainmetrics");
      expect(cmd.objectName).to.equal("domainMetrics");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.dbEvent).to.equal(
        "blogit-analytics-service-dbevent-domainmetrics-created",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call getDomainMetricsById and indexData", async () => {
      const cmd = new DbCreateDomainmetricsCommand({
        session: "session-id",
        requestId: "req-123",
      });
      cmd.dbData = { id: 1 };

      await cmd.indexDataToElastic();

      sinon.assert.calledWith(getDomainMetricsByIdStub, 1);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });
  });

  /* describe("runDbCommand", () => {
    

    it("should update existing domainMetrics if found by unique index", async () => {
      const updateStub = sandbox.stub().resolves();
      const mockdomainMetrics = { update: updateStub, getData: () => ({ id: 2 }) };

      DomainMetricsStub.findOne = sandbox.stub().resolves(mockdomainMetrics);
      DomainMetricsStub.findByPk = sandbox.stub().resolves(null);

      const input = {
        dataClause: {
          
          domainId: "domainId_value",
          
          metricType: "metricType_value",
          
          periodStart: "periodStart_value",
          
          name: "updated"
        },
        checkoutResult: {}
      };

      const cmd = new DbCreateDomainmetricsCommand(input);
      await cmd.runDbCommand();

      expect(input.domainMetrics).to.deep.equal({ id: 2 });
      sinon.assert.calledOnce(updateStub);
    });

    it("should create new domainMetrics if no unique match is found", async () => {
      DomainMetricsStub.findOne = sandbox.stub().resolves(null);
      DomainMetricsStub.findByPk = sandbox.stub().resolves(null);
      DomainMetricsStub.create.resolves({
        getData: () => ({ id: 5, name: "new" }),
      });

      const input = {
        dataClause: {
          
          domainId: "domainId_value",
          
          metricType: "metricType_value",
          
          periodStart: "periodStart_value",
          
          name: "new"
        }
      };

      const cmd = new DbCreateDomainmetricsCommand(input);
      await cmd.runDbCommand();

      expect(input.domainMetrics).to.deep.equal({ id: 5, name: "new" });
      sinon.assert.calledOnce(DomainMetricsStub.create);
    });

    it("should throw HttpServerError on Sequelize update failure", async () => {
      DomainMetricsStub.findByPk.rejects(new Error("Update failed"));

      const input = {
        dataClause: { id: 3 },
        checkoutResult: {},
      };

      const cmd = new DbCreateDomainmetricsCommand(input);

      try {
        await cmd.runDbCommand();
        throw new Error("Should have thrown");
      } catch (err) {
        expect(err).to.be.instanceOf(Error);
        expect(err.message).to.include("Error in checking unique index");
      }
    });
  });*/ //// go back to fix

  describe("dbCreateDomainmetrics", () => {
    it("should execute successfully and return dbData", async () => {
      DomainMetricsStub.create.resolves({ getData: () => ({ id: 9 }) });

      const input = { dataClause: { name: "domainMetrics" } };
      const result = await dbCreateDomainmetrics(input);

      expect(result).to.deep.equal({ id: 9 });
    });
  });
});
