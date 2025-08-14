const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("createArticleMetrics module", () => {
  let sandbox;
  let createArticleMetrics;
  let ArticleMetricsStub, ElasticIndexerStub, newUUIDStub;

  const fakeId = "uuid-123";
  const baseValidInput = {
    articleId: "articleId_val",
    metricType: "metricType_val",
    periodStart: "periodStart_val",
    value: "value_val",
  };
  const mockCreatedArticleMetrics = {
    getData: () => ({ id: fakeId, ...baseValidInput }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ArticleMetricsStub = {
      create: sandbox.stub().resolves(mockCreatedArticleMetrics),
    };

    ElasticIndexerStub = sandbox.stub().returns({
      indexData: sandbox.stub().resolves(),
    });

    newUUIDStub = sandbox.stub().returns(fakeId);

    createArticleMetrics = proxyquire(
      "../../../../../src/db-layer/main/ArticleMetrics/utils/createArticleMetrics",
      {
        models: { ArticleMetrics: ArticleMetricsStub },
        serviceCommon: { ElasticIndexer: ElasticIndexerStub },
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
          newUUID: newUUIDStub,
        },
      },
    );
  });

  afterEach(() => sandbox.restore());

  const getValidInput = (overrides = {}) => ({
    ...baseValidInput,
    ...overrides,
  });

  describe("createArticleMetrics", () => {
    it("should create ArticleMetrics and index to elastic if valid data", async () => {
      const input = getValidInput();
      const result = await createArticleMetrics(input);

      expect(result).to.deep.equal({ id: fakeId, ...baseValidInput });
      sinon.assert.calledOnce(ArticleMetricsStub.create);
      sinon.assert.calledOnce(ElasticIndexerStub);
    });

    it("should throw HttpServerError if ArticleMetrics.create fails", async () => {
      ArticleMetricsStub.create.rejects(new Error("DB error"));
      const input = getValidInput();

      try {
        await createArticleMetrics(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenCreatingArticleMetrics",
        );
        expect(err.details.message).to.equal("DB error");
      }
    });
  });

  describe("validateData", () => {
    it("should generate new UUID if id is not provided", async () => {
      const input = getValidInput();
      delete input.id;
      await createArticleMetrics(input);
      sinon.assert.calledOnce(newUUIDStub);
    });

    it("should use provided id if present", async () => {
      const input = getValidInput({ id: "existing-id" });
      await createArticleMetrics(input);
      sinon.assert.notCalled(newUUIDStub);
      sinon.assert.calledWith(
        ArticleMetricsStub.create,
        sinon.match({ id: "existing-id" }),
      );
    });

    it("should not throw if requiredFields is satisfied", async () => {
      const input = getValidInput();
      await createArticleMetrics(input);
    });

    it("should not overwrite id if already present", async () => {
      const input = getValidInput({ id: "custom-id" });
      await createArticleMetrics(input);
      sinon.assert.notCalled(newUUIDStub);
      sinon.assert.calledWith(
        ArticleMetricsStub.create,
        sinon.match({ id: "custom-id" }),
      );
    });

    it("should throw BadRequestError if required field is missing", async () => {
      const input = getValidInput();
      delete input["articleId"];
      try {
        await createArticleMetrics(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include('Field "articleId" is required');
      }
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer with articleMetrics data", async () => {
      const input = getValidInput();
      await createArticleMetrics(input);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });

    it("should throw HttpServerError if ElasticIndexer.indexData fails", async () => {
      ElasticIndexerStub().indexData.rejects(new Error("Elastic error"));
      const input = getValidInput();

      try {
        await createArticleMetrics(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenCreatingArticleMetrics",
        );
        expect(err.details.message).to.equal("Elastic error");
      }
    });
  });
});
