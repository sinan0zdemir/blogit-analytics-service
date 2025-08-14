const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getPlatformMetricsByQuery module", () => {
  let sandbox;
  let getPlatformMetricsByQuery;
  let PlatformMetricsStub;

  const fakeId = "uuid-123";
  const fakeRecord = {
    id: fakeId,
    name: "Test PlatformMetrics",
    getData: () => ({ id: fakeId, name: "Test PlatformMetrics" }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    PlatformMetricsStub = {
      findOne: sandbox.stub().resolves(fakeRecord),
    };

    getPlatformMetricsByQuery = proxyquire(
      "../../../../../src/db-layer/main/PlatformMetrics/utils/getPlatformMetricsByQuery",
      {
        models: { PlatformMetrics: PlatformMetricsStub },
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

  describe("getPlatformMetricsByQuery", () => {
    it("should return the result of getData if found", async () => {
      const result = await getPlatformMetricsByQuery({ id: fakeId });

      expect(result).to.deep.equal({
        id: fakeId,
        name: "Test PlatformMetrics",
      });
      sinon.assert.calledOnce(PlatformMetricsStub.findOne);
      sinon.assert.calledWith(PlatformMetricsStub.findOne, {
        where: {
          id: fakeId,
          isActive: true,
        },
      });
    });

    it("should return null if no record is found", async () => {
      PlatformMetricsStub.findOne.resolves(null);

      const result = await getPlatformMetricsByQuery({ id: fakeId });

      expect(result).to.be.null;
      sinon.assert.calledOnce(PlatformMetricsStub.findOne);
    });

    it("should throw BadRequestError if query is undefined", async () => {
      try {
        await getPlatformMetricsByQuery(undefined);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw BadRequestError if query is not an object", async () => {
      try {
        await getPlatformMetricsByQuery("invalid-query");
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should wrap findOne errors in HttpServerError", async () => {
      PlatformMetricsStub.findOne.rejects(new Error("findOne failed"));

      try {
        await getPlatformMetricsByQuery({ test: true });
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingPlatformMetricsByQuery",
        );
        expect(err.details.message).to.equal("findOne failed");
      }
    });

    it("should return undefined if getData returns undefined", async () => {
      PlatformMetricsStub.findOne.resolves({ getData: () => undefined });

      const result = await getPlatformMetricsByQuery({ id: fakeId });

      expect(result).to.be.undefined;
    });
  });
});
