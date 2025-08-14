const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getArticleMetricsAggById module", () => {
  let sandbox;
  let getArticleMetricsAggById;
  let ArticleMetricsStub;

  const fakeId = "uuid-123";
  const fakeData = { id: fakeId, name: "Test ArticleMetrics" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ArticleMetricsStub = {
      findOne: sandbox.stub().resolves({ getData: () => fakeData }),
      findAll: sandbox
        .stub()
        .resolves([
          { getData: () => ({ id: "1", name: "Item 1" }) },
          { getData: () => ({ id: "2", name: "Item 2" }) },
        ]),
      getCqrsJoins: sandbox.stub().resolves(),
    };

    getArticleMetricsAggById = proxyquire(
      "../../../../../src/db-layer/main/ArticleMetrics/utils/getArticleMetricsAggById",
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
        sequelize: { Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getArticleMetricsAggById", () => {
    it("should return getData() with includes for single ID", async () => {
      const result = await getArticleMetricsAggById(fakeId);
      expect(result).to.deep.equal(fakeData);
      sinon.assert.calledOnce(ArticleMetricsStub.findOne);
      sinon.assert.calledOnce(ArticleMetricsStub.getCqrsJoins);
    });

    it("should return mapped getData() for array of IDs", async () => {
      const result = await getArticleMetricsAggById(["1", "2"]);
      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);
      sinon.assert.calledOnce(ArticleMetricsStub.findAll);
      sinon.assert.calledOnce(ArticleMetricsStub.getCqrsJoins);
    });

    it("should return null if not found for single ID", async () => {
      ArticleMetricsStub.findOne.resolves(null);
      const result = await getArticleMetricsAggById(fakeId);
      expect(result).to.equal(null);
    });

    it("should return empty array if input is array but no results", async () => {
      ArticleMetricsStub.findAll.resolves([]);
      const result = await getArticleMetricsAggById(["nope"]);
      expect(result).to.deep.equal([]);
    });

    it("should return undefined if getData returns undefined in array items", async () => {
      ArticleMetricsStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);
      const result = await getArticleMetricsAggById(["1", "2"]);
      expect(result).to.deep.equal([undefined, undefined]);
    });

    it("should return undefined if getData returns undefined in single ID", async () => {
      ArticleMetricsStub.findOne.resolves({ getData: () => undefined });
      const result = await getArticleMetricsAggById(fakeId);
      expect(result).to.be.undefined;
    });

    it("should throw HttpServerError on unexpected error (findOne)", async () => {
      ArticleMetricsStub.findOne.rejects(new Error("fail"));
      try {
        await getArticleMetricsAggById(fakeId);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingArticleMetricsAggById",
        );
        expect(err.details.message).to.equal("fail");
      }
    });

    it("should throw HttpServerError on unexpected error (findAll)", async () => {
      ArticleMetricsStub.findAll.rejects(new Error("all fail"));
      try {
        await getArticleMetricsAggById(["1"]);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingArticleMetricsAggById",
        );
        expect(err.details.message).to.equal("all fail");
      }
    });

    it("should throw HttpServerError if getCqrsJoins fails", async () => {
      ArticleMetricsStub.getCqrsJoins.rejects(new Error("joins fail"));
      try {
        await getArticleMetricsAggById(fakeId);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingArticleMetricsAggById",
        );
        expect(err.details.message).to.equal("joins fail");
      }
    });
  });
});
