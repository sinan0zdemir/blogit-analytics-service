const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getDomainMetricsByQuery module", () => {
  let sandbox;
  let getDomainMetricsByQuery;
  let DomainMetricsStub;

  const fakeId = "uuid-123";
  const fakeRecord = {
    id: fakeId,
    name: "Test DomainMetrics",
    getData: () => ({ id: fakeId, name: "Test DomainMetrics" }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    DomainMetricsStub = {
      findOne: sandbox.stub().resolves(fakeRecord),
    };

    getDomainMetricsByQuery = proxyquire(
      "../../../../../src/db-layer/main/DomainMetrics/utils/getDomainMetricsByQuery",
      {
        models: { DomainMetrics: DomainMetricsStub },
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

  describe("getDomainMetricsByQuery", () => {
    it("should return the result of getData if found", async () => {
      const result = await getDomainMetricsByQuery({ id: fakeId });

      expect(result).to.deep.equal({ id: fakeId, name: "Test DomainMetrics" });
      sinon.assert.calledOnce(DomainMetricsStub.findOne);
      sinon.assert.calledWith(DomainMetricsStub.findOne, {
        where: {
          id: fakeId,
          isActive: true,
        },
      });
    });

    it("should return null if no record is found", async () => {
      DomainMetricsStub.findOne.resolves(null);

      const result = await getDomainMetricsByQuery({ id: fakeId });

      expect(result).to.be.null;
      sinon.assert.calledOnce(DomainMetricsStub.findOne);
    });

    it("should throw BadRequestError if query is undefined", async () => {
      try {
        await getDomainMetricsByQuery(undefined);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw BadRequestError if query is not an object", async () => {
      try {
        await getDomainMetricsByQuery("invalid-query");
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should wrap findOne errors in HttpServerError", async () => {
      DomainMetricsStub.findOne.rejects(new Error("findOne failed"));

      try {
        await getDomainMetricsByQuery({ test: true });
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingDomainMetricsByQuery",
        );
        expect(err.details.message).to.equal("findOne failed");
      }
    });

    it("should return undefined if getData returns undefined", async () => {
      DomainMetricsStub.findOne.resolves({ getData: () => undefined });

      const result = await getDomainMetricsByQuery({ id: fakeId });

      expect(result).to.be.undefined;
    });
  });
});
