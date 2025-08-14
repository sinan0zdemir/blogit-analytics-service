const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getArticleMetricsByQuery module", () => {
  let sandbox;
  let getArticleMetricsByQuery;
  let ArticleMetricsStub;

  const fakeId = "uuid-123";
  const fakeRecord = {
    id: fakeId,
    name: "Test ArticleMetrics",
    getData: () => ({ id: fakeId, name: "Test ArticleMetrics" }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ArticleMetricsStub = {
      findOne: sandbox.stub().resolves(fakeRecord),
    };

    getArticleMetricsByQuery = proxyquire(
      "../../../../../src/db-layer/main/ArticleMetrics/utils/getArticleMetricsByQuery",
      {
        models: { ArticleMetrics: ArticleMetricsStub },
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

  describe("getArticleMetricsByQuery", () => {
    it("should return the result of getData if found", async () => {
      const result = await getArticleMetricsByQuery({ id: fakeId });

      expect(result).to.deep.equal({ id: fakeId, name: "Test ArticleMetrics" });
      sinon.assert.calledOnce(ArticleMetricsStub.findOne);
      sinon.assert.calledWith(ArticleMetricsStub.findOne, {
        where: {
          id: fakeId,
          isActive: true,
        },
      });
    });

    it("should return null if no record is found", async () => {
      ArticleMetricsStub.findOne.resolves(null);

      const result = await getArticleMetricsByQuery({ id: fakeId });

      expect(result).to.be.null;
      sinon.assert.calledOnce(ArticleMetricsStub.findOne);
    });

    it("should throw BadRequestError if query is undefined", async () => {
      try {
        await getArticleMetricsByQuery(undefined);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw BadRequestError if query is not an object", async () => {
      try {
        await getArticleMetricsByQuery("invalid-query");
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should wrap findOne errors in HttpServerError", async () => {
      ArticleMetricsStub.findOne.rejects(new Error("findOne failed"));

      try {
        await getArticleMetricsByQuery({ test: true });
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingArticleMetricsByQuery",
        );
        expect(err.details.message).to.equal("findOne failed");
      }
    });

    it("should return undefined if getData returns undefined", async () => {
      ArticleMetricsStub.findOne.resolves({ getData: () => undefined });

      const result = await getArticleMetricsByQuery({ id: fakeId });

      expect(result).to.be.undefined;
    });
  });
});
