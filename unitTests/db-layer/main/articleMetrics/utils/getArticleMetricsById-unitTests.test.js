const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getArticleMetricsById module", () => {
  let sandbox;
  let getArticleMetricsById;
  let ArticleMetricsStub;

  const fakeId = "uuid-123";
  const fakeData = { id: fakeId, name: "Test ArticleMetrics" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ArticleMetricsStub = {
      findOne: sandbox.stub().resolves({
        getData: () => fakeData,
      }),
      findAll: sandbox
        .stub()
        .resolves([
          { getData: () => ({ id: "1", name: "Item 1" }) },
          { getData: () => ({ id: "2", name: "Item 2" }) },
        ]),
    };

    getArticleMetricsById = proxyquire(
      "../../../../../src/db-layer/main/ArticleMetrics/utils/getArticleMetricsById",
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

  describe("getArticleMetricsById", () => {
    it("should return getData() for single ID", async () => {
      const result = await getArticleMetricsById(fakeId);
      expect(result).to.deep.equal(fakeData);
      sinon.assert.calledOnce(ArticleMetricsStub.findOne);
      sinon.assert.calledWith(
        ArticleMetricsStub.findOne,
        sinon.match.has("where", sinon.match.has("id", fakeId)),
      );
    });

    it("should return mapped getData() results for array of IDs", async () => {
      const result = await getArticleMetricsById(["1", "2"]);
      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);
      sinon.assert.calledOnce(ArticleMetricsStub.findAll);
      sinon.assert.calledWithMatch(ArticleMetricsStub.findAll, {
        where: { id: { [Op.in]: ["1", "2"] } },
      });
    });

    it("should return null if record not found (single ID)", async () => {
      ArticleMetricsStub.findOne.resolves(null);
      const result = await getArticleMetricsById(fakeId);
      expect(result).to.be.null;
    });

    it("should return null if empty array returned from findAll", async () => {
      ArticleMetricsStub.findAll.resolves([]);
      const result = await getArticleMetricsById(["a", "b"]);
      expect(result).to.deep.equal([]);
    });

    it("should wrap unexpected errors with HttpServerError (single ID)", async () => {
      ArticleMetricsStub.findOne.rejects(new Error("DB failure"));
      try {
        await getArticleMetricsById("test");
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingArticleMetricsById",
        );
        expect(err.details.message).to.equal("DB failure");
      }
    });

    it("should wrap unexpected errors with HttpServerError (array of IDs)", async () => {
      ArticleMetricsStub.findAll.rejects(new Error("array failure"));
      try {
        await getArticleMetricsById(["fail"]);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingArticleMetricsById",
        );
        expect(err.details.message).to.equal("array failure");
      }
    });

    it("should return undefined if getData() returns undefined", async () => {
      ArticleMetricsStub.findOne.resolves({ getData: () => undefined });
      const result = await getArticleMetricsById(fakeId);
      expect(result).to.be.undefined;
    });

    it("should return array of undefineds if getData() returns undefined per item", async () => {
      ArticleMetricsStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);
      const result = await getArticleMetricsById(["1", "2"]);
      expect(result).to.deep.equal([undefined, undefined]);
    });
  });
});
