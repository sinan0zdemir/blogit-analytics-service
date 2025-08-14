const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getIdListOfArticleMetricsByField module", () => {
  let sandbox;
  let getIdListOfArticleMetricsByField;
  let ArticleMetricsStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ArticleMetricsStub = {
      findAll: sandbox.stub().resolves([{ id: "1" }, { id: "2" }]),
      articleId: "example-type",
    };

    getIdListOfArticleMetricsByField = proxyquire(
      "../../../../../src/db-layer/main/ArticleMetrics/utils/getIdListOfArticleMetricsByField",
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
          NotFoundError: class NotFoundError extends Error {
            constructor(msg) {
              super(msg);
              this.name = "NotFoundError";
            }
          },
        },
        sequelize: { Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getIdListOfArticleMetricsByField", () => {
    it("should return list of IDs when valid field and value is given", async () => {
      ArticleMetricsStub["articleId"] = "string";
      const result = await getIdListOfArticleMetricsByField(
        "articleId",
        "test-value",
        false,
      );
      expect(result).to.deep.equal(["1", "2"]);
      sinon.assert.calledOnce(ArticleMetricsStub.findAll);
    });

    it("should return list of IDs using Op.contains if isArray is true", async () => {
      ArticleMetricsStub["articleId"] = "string";
      const result = await getIdListOfArticleMetricsByField(
        "articleId",
        "val",
        true,
      );
      const call = ArticleMetricsStub.findAll.getCall(0);
      expect(call.args[0].where["articleId"][Op.contains]).to.include("val");
    });

    it("should throw BadRequestError if field name is invalid", async () => {
      try {
        await getIdListOfArticleMetricsByField("nonexistentField", "x", false);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field name");
      }
    });

    it("should throw BadRequestError if field value has wrong type", async () => {
      ArticleMetricsStub["articleId"] = 123; // expects number

      try {
        await getIdListOfArticleMetricsByField(
          "articleId",
          "wrong-type",
          false,
        );
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field value type");
      }
    });

    it("should throw NotFoundError if no records are found", async () => {
      ArticleMetricsStub.findAll.resolves([]);
      ArticleMetricsStub["articleId"] = "string";

      try {
        await getIdListOfArticleMetricsByField("articleId", "nomatch", false);
        throw new Error("Expected NotFoundError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("NotFoundError");
        expect(err.details.message).to.include(
          "ArticleMetrics with the specified criteria not found",
        );
      }
    });

    it("should wrap findAll error in HttpServerError", async () => {
      ArticleMetricsStub.findAll.rejects(new Error("query failed"));
      ArticleMetricsStub["articleId"] = "string";

      try {
        await getIdListOfArticleMetricsByField("articleId", "test", false);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.message).to.equal("query failed");
      }
    });
  });
});
