const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbGetAnalyticseventCommand is exported from main code

describe("DbGetAnalyticseventCommand", () => {
  let DbGetAnalyticseventCommand, dbGetAnalyticsevent;
  let sandbox, AnalyticsEventStub, BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AnalyticsEventStub = {
      getCqrsJoins: sandbox.stub().resolves(),
    };

    BaseCommandStub = class {
      constructor(input, model) {
        this.input = input;
        this.model = model;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.analyticsEventId || 101 };
      }

      async execute() {
        return this.dbData;
      }

      loadHookFunctions() {}
      initOwnership() {}
      createEntityCacher() {}
    };

    ({ DbGetAnalyticseventCommand, dbGetAnalyticsevent } = proxyquire(
      "../../../../src/db-layer/main/analyticsEvent/dbGetAnalyticsevent",
      {
        models: { AnalyticsEvent: AnalyticsEventStub },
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
      const cmd = new DbGetAnalyticseventCommand({});
      expect(cmd.commandName).to.equal("dbGetAnalyticsevent");
      expect(cmd.objectName).to.equal("analyticsEvent");
      expect(cmd.serviceLabel).to.equal("blogit-analytics-service");
      expect(cmd.nullResult).to.be.false;
    });
  });

  describe("getCqrsJoins", () => {
    it("should call AnalyticsEvent.getCqrsJoins if exists", async () => {
      const cmd = new DbGetAnalyticseventCommand({});
      await cmd.getCqrsJoins({ test: true });
      sinon.assert.calledOnce(AnalyticsEventStub.getCqrsJoins);
    });

    it("should skip getCqrsJoins if method is missing", async () => {
      delete AnalyticsEventStub.getCqrsJoins;
      const cmd = new DbGetAnalyticseventCommand({});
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
      const cmd = new DbGetAnalyticseventCommand({});
      const result = cmd.buildIncludes(true);
      expect(result).to.deep.equal([]);
    });

    it("should return [] includes even if getJoins is absent", () => {
      const cmd = new DbGetAnalyticseventCommand({}); // input.getJoins is undefined
      const result = cmd.buildIncludes(false);
      expect(result).to.deep.equal([]);
    });
  });

  describe("dbGetAnalyticsevent", () => {
    it("should execute dbGetAnalyticsevent and return analyticsEvent data", async () => {
      const result = await dbGetAnalyticsevent({
        analyticsEventId: 777,
        session: "sess",
        requestId: "req",
      });

      expect(result).to.deep.equal({ id: 777 });
    });
  });
});
