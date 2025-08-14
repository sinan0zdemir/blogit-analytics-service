const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getAuthorMetricsCountByQuery module", () => {
  let sandbox;
  let getAuthorMetricsCountByQuery;
  let AuthorMetricsStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AuthorMetricsStub = {
      count: sandbox.stub(),
      sum: sandbox.stub(),
      avg: sandbox.stub(),
      min: sandbox.stub(),
      max: sandbox.stub(),
    };

    getAuthorMetricsCountByQuery = proxyquire(
      "../../../../../src/db-layer/main/AuthorMetrics/utils/getAuthorMetricsStatsByQuery",
      {
        models: { AuthorMetrics: AuthorMetricsStub },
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

  describe("getAuthorMetricsCountByQuery", () => {
    const query = { isActive: true };

    it("should return count if stats is ['count']", async () => {
      AuthorMetricsStub.count.resolves(10);
      const result = await getAuthorMetricsCountByQuery(query, ["count"]);
      expect(result).to.equal(10);
    });

    it("should return single sum result if stats is ['sum(price)']", async () => {
      AuthorMetricsStub.sum.resolves(100);
      const result = await getAuthorMetricsCountByQuery(query, ["sum(price)"]);
      expect(result).to.equal(100);
    });

    it("should return single avg result if stats is ['avg(score)']", async () => {
      AuthorMetricsStub.avg.resolves(42);
      const result = await getAuthorMetricsCountByQuery(query, ["avg(score)"]);
      expect(result).to.equal(42);
    });

    it("should return single min result if stats is ['min(height)']", async () => {
      AuthorMetricsStub.min.resolves(1);
      const result = await getAuthorMetricsCountByQuery(query, ["min(height)"]);
      expect(result).to.equal(1);
    });

    it("should return single max result if stats is ['max(weight)']", async () => {
      AuthorMetricsStub.max.resolves(99);
      const result = await getAuthorMetricsCountByQuery(query, ["max(weight)"]);
      expect(result).to.equal(99);
    });

    it("should return object for multiple stats", async () => {
      AuthorMetricsStub.count.resolves(5);
      AuthorMetricsStub.sum.resolves(150);
      AuthorMetricsStub.avg.resolves(75);

      const result = await getAuthorMetricsCountByQuery(query, [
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
      AuthorMetricsStub.count.resolves(7);
      const result = await getAuthorMetricsCountByQuery(query, []);
      expect(result).to.equal(7);
    });

    it("should fallback to count if stats has no valid entry", async () => {
      AuthorMetricsStub.count.resolves(99);
      const result = await getAuthorMetricsCountByQuery(query, ["unknown()"]);
      expect(result).to.equal(99);
    });

    it("should wrap error in HttpServerError if count fails", async () => {
      AuthorMetricsStub.count.rejects(new Error("count failed"));
      try {
        await getAuthorMetricsCountByQuery(query, ["count"]);
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingAuthorMetricsStatsByQuery",
        );
        expect(err.details.message).to.equal("count failed");
      }
    });

    it("should wrap error in HttpServerError if sum fails", async () => {
      AuthorMetricsStub.sum.rejects(new Error("sum failed"));
      try {
        await getAuthorMetricsCountByQuery(query, ["sum(price)"]);
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.message).to.equal("sum failed");
      }
    });
  });
});
