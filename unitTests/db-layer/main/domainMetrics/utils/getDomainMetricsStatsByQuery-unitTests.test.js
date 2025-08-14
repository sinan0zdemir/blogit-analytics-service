const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getDomainMetricsCountByQuery module", () => {
  let sandbox;
  let getDomainMetricsCountByQuery;
  let DomainMetricsStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    DomainMetricsStub = {
      count: sandbox.stub(),
      sum: sandbox.stub(),
      avg: sandbox.stub(),
      min: sandbox.stub(),
      max: sandbox.stub(),
    };

    getDomainMetricsCountByQuery = proxyquire(
      "../../../../../src/db-layer/main/DomainMetrics/utils/getDomainMetricsStatsByQuery",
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
          hexaLogger: { insertError: sandbox.stub() },
        },
        sequelize: { Op: require("sequelize").Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getDomainMetricsCountByQuery", () => {
    const query = { isActive: true };

    it("should return count if stats is ['count']", async () => {
      DomainMetricsStub.count.resolves(10);
      const result = await getDomainMetricsCountByQuery(query, ["count"]);
      expect(result).to.equal(10);
    });

    it("should return single sum result if stats is ['sum(price)']", async () => {
      DomainMetricsStub.sum.resolves(100);
      const result = await getDomainMetricsCountByQuery(query, ["sum(price)"]);
      expect(result).to.equal(100);
    });

    it("should return single avg result if stats is ['avg(score)']", async () => {
      DomainMetricsStub.avg.resolves(42);
      const result = await getDomainMetricsCountByQuery(query, ["avg(score)"]);
      expect(result).to.equal(42);
    });

    it("should return single min result if stats is ['min(height)']", async () => {
      DomainMetricsStub.min.resolves(1);
      const result = await getDomainMetricsCountByQuery(query, ["min(height)"]);
      expect(result).to.equal(1);
    });

    it("should return single max result if stats is ['max(weight)']", async () => {
      DomainMetricsStub.max.resolves(99);
      const result = await getDomainMetricsCountByQuery(query, ["max(weight)"]);
      expect(result).to.equal(99);
    });

    it("should return object for multiple stats", async () => {
      DomainMetricsStub.count.resolves(5);
      DomainMetricsStub.sum.resolves(150);
      DomainMetricsStub.avg.resolves(75);

      const result = await getDomainMetricsCountByQuery(query, [
        "count",
        "sum(price)",
        "avg(score)",
      ]);

      expect(result).to.deep.equal({
        count: 5,
        "sum-price": 150,
        "avg-score": 75,
      });
    });

    it("should fallback to count if stats is empty", async () => {
      DomainMetricsStub.count.resolves(7);
      const result = await getDomainMetricsCountByQuery(query, []);
      expect(result).to.equal(7);
    });

    it("should fallback to count if stats has no valid entry", async () => {
      DomainMetricsStub.count.resolves(99);
      const result = await getDomainMetricsCountByQuery(query, ["unknown()"]);
      expect(result).to.equal(99);
    });

    it("should wrap error in HttpServerError if count fails", async () => {
      DomainMetricsStub.count.rejects(new Error("count failed"));
      try {
        await getDomainMetricsCountByQuery(query, ["count"]);
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingDomainMetricsStatsByQuery",
        );
        expect(err.details.message).to.equal("count failed");
      }
    });

    it("should wrap error in HttpServerError if sum fails", async () => {
      DomainMetricsStub.sum.rejects(new Error("sum failed"));
      try {
        await getDomainMetricsCountByQuery(query, ["sum(price)"]);
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.message).to.equal("sum failed");
      }
    });
  });
});
