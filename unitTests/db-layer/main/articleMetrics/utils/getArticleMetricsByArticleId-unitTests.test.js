const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getArticleMetricsByArticleId module", () => {
  let sandbox;
  let getArticleMetricsByArticleId;
  let ArticleMetricsStub;

  const mockData = { id: "123", name: "Test ArticleMetrics" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ArticleMetricsStub = {
      findOne: sandbox.stub().resolves({
        getData: () => mockData,
      }),
    };

    getArticleMetricsByArticleId = proxyquire(
      "../../../../../src/db-layer/main/ArticleMetrics/utils/getArticleMetricsByArticleId",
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
        },
        sequelize: { Op: require("sequelize").Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getArticleMetricsByArticleId", () => {
    it("should return getData() if articleMetrics is found", async () => {
      const result = await getArticleMetricsByArticleId("some-key");
      expect(result).to.deep.equal(mockData);
      sinon.assert.calledOnce(ArticleMetricsStub.findOne);
      sinon.assert.calledWithMatch(ArticleMetricsStub.findOne, {
        where: { articleId: "some-key" },
      });
    });

    it("should return null if articleMetrics is not found", async () => {
      ArticleMetricsStub.findOne.resolves(null);
      const result = await getArticleMetricsByArticleId("missing-key");
      expect(result).to.equal(null);
    });

    it("should return undefined if getData returns undefined", async () => {
      ArticleMetricsStub.findOne.resolves({ getData: () => undefined });
      const result = await getArticleMetricsByArticleId("key");
      expect(result).to.be.undefined;
    });

    it("should throw HttpServerError if findOne throws", async () => {
      ArticleMetricsStub.findOne.rejects(new Error("db failure"));

      try {
        await getArticleMetricsByArticleId("key");
        throw new Error("Expected to throw");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingArticleMetricsByArticleId",
        );
        expect(err.details.message).to.equal("db failure");
      }
    });
  });
});
