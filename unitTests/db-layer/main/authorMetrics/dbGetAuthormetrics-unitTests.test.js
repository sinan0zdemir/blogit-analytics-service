const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbGetAuthormetricsCommand is exported from main code

describe("DbGetAuthormetricsCommand", () => {
  let DbGetAuthormetricsCommand, dbGetAuthormetrics;
  let sandbox, AuthorMetricsStub, BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AuthorMetricsStub = {
      getCqrsJoins: sandbox.stub().resolves(),
    };

    BaseCommandStub = class {
      constructor(input, model) {
        this.input = input;
        this.model = model;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.authorMetricsId || 101 };
      }

      async execute() {
        return this.dbData;
      }

      loadHookFunctions() {}
      initOwnership() {}
      createEntityCacher() {}
    };

    ({ DbGetAuthormetricsCommand, dbGetAuthormetrics } = proxyquire(
      "../../../../src/db-layer/main/authorMetrics/dbGetAuthormetrics",
      {
        models: { AuthorMetrics: AuthorMetricsStub },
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
      const cmd = new DbGetAuthormetricsCommand({});
      expect(cmd.commandName).to.equal("dbGetAuthormetrics");
      expect(cmd.objectName).to.equal("authorMetrics");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.nullResult).to.be.false;
    });
  });

  describe("getCqrsJoins", () => {
    it("should call AuthorMetrics.getCqrsJoins if exists", async () => {
      const cmd = new DbGetAuthormetricsCommand({});
      await cmd.getCqrsJoins({ test: true });
      sinon.assert.calledOnce(AuthorMetricsStub.getCqrsJoins);
    });

    it("should skip getCqrsJoins if method is missing", async () => {
      delete AuthorMetricsStub.getCqrsJoins;
      const cmd = new DbGetAuthormetricsCommand({});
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
      const cmd = new DbGetAuthormetricsCommand({});
      const result = cmd.buildIncludes(true);
      expect(result).to.deep.equal([]);
    });

    it("should return [] includes even if getJoins is absent", () => {
      const cmd = new DbGetAuthormetricsCommand({}); // input.getJoins is undefined
      const result = cmd.buildIncludes(false);
      expect(result).to.deep.equal([]);
    });
  });

  describe("dbGetAuthormetrics", () => {
    it("should execute dbGetAuthormetrics and return authorMetrics data", async () => {
      const result = await dbGetAuthormetrics({
        authorMetricsId: 777,
        session: "sess",
        requestId: "req",
      });

      expect(result).to.deep.equal({ id: 777 });
    });
  });
});
