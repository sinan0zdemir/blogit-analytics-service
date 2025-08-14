const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("createAuthorMetrics module", () => {
  let sandbox;
  let createAuthorMetrics;
  let AuthorMetricsStub, ElasticIndexerStub, newUUIDStub;

  const fakeId = "uuid-123";
  const baseValidInput = {
    authorId: "authorId_val",
    metricType: "metricType_val",
    periodStart: "periodStart_val",
    value: "value_val",
  };
  const mockCreatedAuthorMetrics = {
    getData: () => ({ id: fakeId, ...baseValidInput }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AuthorMetricsStub = {
      create: sandbox.stub().resolves(mockCreatedAuthorMetrics),
    };

    ElasticIndexerStub = sandbox.stub().returns({
      indexData: sandbox.stub().resolves(),
    });

    newUUIDStub = sandbox.stub().returns(fakeId);

    createAuthorMetrics = proxyquire(
      "../../../../../src/db-layer/main/AuthorMetrics/utils/createAuthorMetrics",
      {
        models: { AuthorMetrics: AuthorMetricsStub },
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

  describe("createAuthorMetrics", () => {
    it("should create AuthorMetrics and index to elastic if valid data", async () => {
      const input = getValidInput();
      const result = await createAuthorMetrics(input);

      expect(result).to.deep.equal({ id: fakeId, ...baseValidInput });
      sinon.assert.calledOnce(AuthorMetricsStub.create);
      sinon.assert.calledOnce(ElasticIndexerStub);
    });

    it("should throw HttpServerError if AuthorMetrics.create fails", async () => {
      AuthorMetricsStub.create.rejects(new Error("DB error"));
      const input = getValidInput();

      try {
        await createAuthorMetrics(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal("errMsg_dbErrorWhenCreatingAuthorMetrics");
        expect(err.details.message).to.equal("DB error");
      }
    });
  });

  describe("validateData", () => {
    it("should generate new UUID if id is not provided", async () => {
      const input = getValidInput();
      delete input.id;
      await createAuthorMetrics(input);
      sinon.assert.calledOnce(newUUIDStub);
    });

    it("should use provided id if present", async () => {
      const input = getValidInput({ id: "existing-id" });
      await createAuthorMetrics(input);
      sinon.assert.notCalled(newUUIDStub);
      sinon.assert.calledWith(
        AuthorMetricsStub.create,
        sinon.match({ id: "existing-id" }),
      );
    });

    it("should not throw if requiredFields is satisfied", async () => {
      const input = getValidInput();
      await createAuthorMetrics(input);
    });

    it("should not overwrite id if already present", async () => {
      const input = getValidInput({ id: "custom-id" });
      await createAuthorMetrics(input);
      sinon.assert.notCalled(newUUIDStub);
      sinon.assert.calledWith(
        AuthorMetricsStub.create,
        sinon.match({ id: "custom-id" }),
      );
    });

    it("should throw BadRequestError if required field is missing", async () => {
      const input = getValidInput();
      delete input["authorId"];
      try {
        await createAuthorMetrics(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include('Field "authorId" is required');
      }
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer with authorMetrics data", async () => {
      const input = getValidInput();
      await createAuthorMetrics(input);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });

    it("should throw HttpServerError if ElasticIndexer.indexData fails", async () => {
      ElasticIndexerStub().indexData.rejects(new Error("Elastic error"));
      const input = getValidInput();

      try {
        await createAuthorMetrics(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal("errMsg_dbErrorWhenCreatingAuthorMetrics");
        expect(err.details.message).to.equal("Elastic error");
      }
    });
  });
});
