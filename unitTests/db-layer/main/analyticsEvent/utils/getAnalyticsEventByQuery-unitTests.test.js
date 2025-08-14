const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getAnalyticsEventByQuery module", () => {
  let sandbox;
  let getAnalyticsEventByQuery;
  let AnalyticsEventStub;

  const fakeId = "uuid-123";
  const fakeRecord = {
    id: fakeId,
    name: "Test AnalyticsEvent",
    getData: () => ({ id: fakeId, name: "Test AnalyticsEvent" }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AnalyticsEventStub = {
      findOne: sandbox.stub().resolves(fakeRecord),
    };

    getAnalyticsEventByQuery = proxyquire(
      "../../../../../src/db-layer/main/AnalyticsEvent/utils/getAnalyticsEventByQuery",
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
          BadRequestError: class BadRequestError extends Error {
            constructor(msg) {
              super(msg);
              this.name = "BadRequestError";
            }
          },
        },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getAnalyticsEventByQuery", () => {
    it("should return the result of getData if found", async () => {
      const result = await getAnalyticsEventByQuery({ id: fakeId });

      expect(result).to.deep.equal({ id: fakeId, name: "Test AnalyticsEvent" });
      sinon.assert.calledOnce(AnalyticsEventStub.findOne);
      sinon.assert.calledWith(AnalyticsEventStub.findOne, {
        where: {
          id: fakeId,
          isActive: true,
        },
      });
    });

    it("should return null if no record is found", async () => {
      AnalyticsEventStub.findOne.resolves(null);

      const result = await getAnalyticsEventByQuery({ id: fakeId });

      expect(result).to.be.null;
      sinon.assert.calledOnce(AnalyticsEventStub.findOne);
    });

    it("should throw BadRequestError if query is undefined", async () => {
      try {
        await getAnalyticsEventByQuery(undefined);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw BadRequestError if query is not an object", async () => {
      try {
        await getAnalyticsEventByQuery("invalid-query");
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should wrap findOne errors in HttpServerError", async () => {
      AnalyticsEventStub.findOne.rejects(new Error("findOne failed"));

      try {
        await getAnalyticsEventByQuery({ test: true });
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingAnalyticsEventByQuery",
        );
        expect(err.details.message).to.equal("findOne failed");
      }
    });

    it("should return undefined if getData returns undefined", async () => {
      AnalyticsEventStub.findOne.resolves({ getData: () => undefined });

      const result = await getAnalyticsEventByQuery({ id: fakeId });

      expect(result).to.be.undefined;
    });
  });
});
