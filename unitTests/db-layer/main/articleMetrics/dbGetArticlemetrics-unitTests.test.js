const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbGetArticlemetricsCommand is exported from main code

describe("DbGetArticlemetricsCommand", () => {
  let DbGetArticlemetricsCommand, dbGetArticlemetrics;
  let sandbox, ArticleMetricsStub, BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ArticleMetricsStub = {
      getCqrsJoins: sandbox.stub().resolves(),
    };

    BaseCommandStub = class {
      constructor(input, model) {
        this.input = input;
        this.model = model;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.articleMetricsId || 101 };
      }

      async execute() {
        return this.dbData;
      }

      loadHookFunctions() {}
      initOwnership() {}
      createEntityCacher() {}
    };

    ({ DbGetArticlemetricsCommand, dbGetArticlemetrics } = proxyquire(
      "../../../../src/db-layer/main/articleMetrics/dbGetArticlemetrics",
      {
        models: { ArticleMetrics: ArticleMetricsStub },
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
      const cmd = new DbGetArticlemetricsCommand({});
      expect(cmd.commandName).to.equal("dbGetArticlemetrics");
      expect(cmd.objectName).to.equal("articleMetrics");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.nullResult).to.be.false;
    });
  });

  describe("getCqrsJoins", () => {
    it("should call ArticleMetrics.getCqrsJoins if exists", async () => {
      const cmd = new DbGetArticlemetricsCommand({});
      await cmd.getCqrsJoins({ test: true });
      sinon.assert.calledOnce(ArticleMetricsStub.getCqrsJoins);
    });

    it("should skip getCqrsJoins if method is missing", async () => {
      delete ArticleMetricsStub.getCqrsJoins;
      const cmd = new DbGetArticlemetricsCommand({});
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
      const cmd = new DbGetArticlemetricsCommand({});
      const result = cmd.buildIncludes(true);
      expect(result).to.deep.equal([]);
    });

    it("should return [] includes even if getJoins is absent", () => {
      const cmd = new DbGetArticlemetricsCommand({}); // input.getJoins is undefined
      const result = cmd.buildIncludes(false);
      expect(result).to.deep.equal([]);
    });
  });

  describe("dbGetArticlemetrics", () => {
    it("should execute dbGetArticlemetrics and return articleMetrics data", async () => {
      const result = await dbGetArticlemetrics({
        articleMetricsId: 777,
        session: "sess",
        requestId: "req",
      });

      expect(result).to.deep.equal({ id: 777 });
    });
  });
});
