const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getAnalyticsEventByEntityId module", () => {
  let sandbox;
  let getAnalyticsEventByEntityId;
  let AnalyticsEventStub;

  const mockData = { id: "123", name: "Test AnalyticsEvent" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AnalyticsEventStub = {
      findOne: sandbox.stub().resolves({
        getData: () => mockData,
      }),
    };

    getAnalyticsEventByEntityId = proxyquire(
      "../../../../../src/db-layer/main/AnalyticsEvent/utils/getAnalyticsEventByEntityId",
      {
        models: { AnalyticsEvent: AnalyticsEventStub },
        common: {
          HttpServerError: class HttpServerError extends Error {
            constructor(msg, details) {
              super(msg);
              this.name = "HttpServerError";
              this.details = details;
            }
          },
        },
        sequelize: { Op: require("sequelize").Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getAnalyticsEventByEntityId", () => {
    it("should return getData() if analyticsEvent is found", async () => {
      const result = await getAnalyticsEventByEntityId("some-key");
      expect(result).to.deep.equal(mockData);
      sinon.assert.calledOnce(AnalyticsEventStub.findOne);
      sinon.assert.calledWithMatch(AnalyticsEventStub.findOne, {
        where: { entityId: "some-key" },
      });
    });

    it("should return null if analyticsEvent is not found", async () => {
      AnalyticsEventStub.findOne.resolves(null);
      const result = await getAnalyticsEventByEntityId("missing-key");
      expect(result).to.equal(null);
    });

    it("should return undefined if getData returns undefined", async () => {
      AnalyticsEventStub.findOne.resolves({ getData: () => undefined });
      const result = await getAnalyticsEventByEntityId("key");
      expect(result).to.be.undefined;
    });

    it("should throw HttpServerError if findOne throws", async () => {
      AnalyticsEventStub.findOne.rejects(new Error("db failure"));

      try {
        await getAnalyticsEventByEntityId("key");
        throw new Error("Expected to throw");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingAnalyticsEventByEntityId",
        );
        expect(err.details.message).to.equal("db failure");
      }
    });
  });
});
