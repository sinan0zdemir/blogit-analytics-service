const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getArticleMetricsListByQuery module", () => {
  let sandbox;
  let getArticleMetricsListByQuery;
  let ArticleMetricsStub;

  const fakeList = [
    { getData: () => ({ id: "1", name: "Item 1" }) },
    { getData: () => ({ id: "2", name: "Item 2" }) },
  ];

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ArticleMetricsStub = {
      findAll: sandbox.stub().resolves(fakeList),
    };

    getArticleMetricsListByQuery = proxyquire(
      "../../../../../src/db-layer/main/ArticleMetrics/utils/getArticleMetricsListByQuery",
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

  describe("getArticleMetricsListByQuery", () => {
    it("should return list of getData() results if query is valid", async () => {
      const result = await getArticleMetricsListByQuery({ isActive: true });

      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);

      sinon.assert.calledOnce(ArticleMetricsStub.findAll);
      sinon.assert.calledWithMatch(ArticleMetricsStub.findAll, {
        where: { isActive: true },
      });
    });

    it("should return [] if findAll returns null", async () => {
      ArticleMetricsStub.findAll.resolves(null);

      const result = await getArticleMetricsListByQuery({ active: false });
      expect(result).to.deep.equal([]);
    });

    it("should return [] if findAll returns empty array", async () => {
      ArticleMetricsStub.findAll.resolves([]);

      const result = await getArticleMetricsListByQuery({ clientId: "xyz" });
      expect(result).to.deep.equal([]);
    });

    it("should return list of undefineds if getData() returns undefined", async () => {
      ArticleMetricsStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);

      const result = await getArticleMetricsListByQuery({ active: true });
      expect(result).to.deep.equal([undefined, undefined]);
    });

    it("should throw BadRequestError if query is undefined", async () => {
      try {
        await getArticleMetricsListByQuery(undefined);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw BadRequestError if query is not an object", async () => {
      try {
        await getArticleMetricsListByQuery("not-an-object");
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw HttpServerError if findAll fails", async () => {
      ArticleMetricsStub.findAll.rejects(new Error("findAll failed"));

      try {
        await getArticleMetricsListByQuery({ some: "query" });
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingArticleMetricsListByQuery",
        );
        expect(err.details.message).to.equal("findAll failed");
      }
    });
  });
});
