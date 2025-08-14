const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbGetDomainmetricsCommand is exported from main code

describe("DbGetDomainmetricsCommand", () => {
  let DbGetDomainmetricsCommand, dbGetDomainmetrics;
  let sandbox, DomainMetricsStub, BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    DomainMetricsStub = {
      getCqrsJoins: sandbox.stub().resolves(),
    };

    BaseCommandStub = class {
      constructor(input, model) {
        this.input = input;
        this.model = model;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.domainMetricsId || 101 };
      }

      async execute() {
        return this.dbData;
      }

      loadHookFunctions() {}
      initOwnership() {}
      createEntityCacher() {}
    };

    ({ DbGetDomainmetricsCommand, dbGetDomainmetrics } = proxyquire(
      "../../../../src/db-layer/main/domainMetrics/dbGetDomainmetrics",
      {
        models: { DomainMetrics: DomainMetricsStub },
        dbCommand: {
          DBGetSequelizeCommand: BaseCommandStub,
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
    it("should set command metadata correctly", () => {
      const cmd = new DbGetDomainmetricsCommand({});
      expect(cmd.commandName).to.equal("dbGetDomainmetrics");
      expect(cmd.objectName).to.equal("domainMetrics");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.nullResult).to.be.false;
    });
  });

  describe("getCqrsJoins", () => {
    it("should call DomainMetrics.getCqrsJoins if exists", async () => {
      const cmd = new DbGetDomainmetricsCommand({});
      await cmd.getCqrsJoins({ test: true });
      sinon.assert.calledOnce(DomainMetricsStub.getCqrsJoins);
    });

    it("should skip getCqrsJoins if method is missing", async () => {
      delete DomainMetricsStub.getCqrsJoins;
      const cmd = new DbGetDomainmetricsCommand({});
      let errorThrown = false;
      try {
        await cmd.getCqrsJoins({});
      } catch (err) {
        errorThrown = true;
      }

      expect(errorThrown).to.be.false;
    });
  });

  describe("buildIncludes", () => {
    it("should return [] includes", () => {
      const cmd = new DbGetDomainmetricsCommand({});
      const result = cmd.buildIncludes(true);
      expect(result).to.deep.equal([]);
    });

    it("should return [] includes even if getJoins is absent", () => {
      const cmd = new DbGetDomainmetricsCommand({}); // input.getJoins is undefined
      const result = cmd.buildIncludes(false);
      expect(result).to.deep.equal([]);
    });
  });

  describe("dbGetDomainmetrics", () => {
    it("should execute dbGetDomainmetrics and return domainMetrics data", async () => {
      const result = await dbGetDomainmetrics({
        domainMetricsId: 777,
        session: "sess",
        requestId: "req",
      });

      expect(result).to.deep.equal({ id: 777 });
    });
  });
});
