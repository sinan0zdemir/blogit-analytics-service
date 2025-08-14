const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbGetPlatformmetricsCommand is exported from main code

describe("DbGetPlatformmetricsCommand", () => {
  let DbGetPlatformmetricsCommand, dbGetPlatformmetrics;
  let sandbox, PlatformMetricsStub, BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    PlatformMetricsStub = {
      getCqrsJoins: sandbox.stub().resolves(),
    };

    BaseCommandStub = class {
      constructor(input, model) {
        this.input = input;
        this.model = model;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.platformMetricsId || 101 };
      }

      async execute() {
        return this.dbData;
      }

      loadHookFunctions() {}
      initOwnership() {}
      createEntityCacher() {}
    };

    ({ DbGetPlatformmetricsCommand, dbGetPlatformmetrics } = proxyquire(
      "../../../../src/db-layer/main/platformMetrics/dbGetPlatformmetrics",
      {
        models: { PlatformMetrics: PlatformMetricsStub },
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
      const cmd = new DbGetPlatformmetricsCommand({});
      expect(cmd.commandName).to.equal("dbGetPlatformmetrics");
      expect(cmd.objectName).to.equal("platformMetrics");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.nullResult).to.be.false;
    });
  });

  describe("getCqrsJoins", () => {
    it("should call PlatformMetrics.getCqrsJoins if exists", async () => {
      const cmd = new DbGetPlatformmetricsCommand({});
      await cmd.getCqrsJoins({ test: true });
      sinon.assert.calledOnce(PlatformMetricsStub.getCqrsJoins);
    });

    it("should skip getCqrsJoins if method is missing", async () => {
      delete PlatformMetricsStub.getCqrsJoins;
      const cmd = new DbGetPlatformmetricsCommand({});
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
      const cmd = new DbGetPlatformmetricsCommand({});
      const result = cmd.buildIncludes(true);
      expect(result).to.deep.equal([]);
    });

    it("should return [] includes even if getJoins is absent", () => {
      const cmd = new DbGetPlatformmetricsCommand({}); // input.getJoins is undefined
      const result = cmd.buildIncludes(false);
      expect(result).to.deep.equal([]);
    });
  });

  describe("dbGetPlatformmetrics", () => {
    it("should execute dbGetPlatformmetrics and return platformMetrics data", async () => {
      const result = await dbGetPlatformmetrics({
        platformMetricsId: 777,
        session: "sess",
        requestId: "req",
      });

      expect(result).to.deep.equal({ id: 777 });
    });
  });
});
