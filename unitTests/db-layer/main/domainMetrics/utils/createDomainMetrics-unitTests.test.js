const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("createDomainMetrics module", () => {
  let sandbox;
  let createDomainMetrics;
  let DomainMetricsStub, ElasticIndexerStub, newUUIDStub;

  const fakeId = "uuid-123";
  const baseValidInput = {
    domainId: "domainId_val",
    metricType: "metricType_val",
    periodStart: "periodStart_val",
    value: "value_val",
  };
  const mockCreatedDomainMetrics = {
    getData: () => ({ id: fakeId, ...baseValidInput }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    DomainMetricsStub = {
      create: sandbox.stub().resolves(mockCreatedDomainMetrics),
    };

    ElasticIndexerStub = sandbox.stub().returns({
      indexData: sandbox.stub().resolves(),
    });

    newUUIDStub = sandbox.stub().returns(fakeId);

    createDomainMetrics = proxyquire(
      "../../../../../src/db-layer/main/DomainMetrics/utils/createDomainMetrics",
      {
        models: { DomainMetrics: DomainMetricsStub },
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

  describe("createDomainMetrics", () => {
    it("should create DomainMetrics and index to elastic if valid data", async () => {
      const input = getValidInput();
      const result = await createDomainMetrics(input);

      expect(result).to.deep.equal({ id: fakeId, ...baseValidInput });
      sinon.assert.calledOnce(DomainMetricsStub.create);
      sinon.assert.calledOnce(ElasticIndexerStub);
    });

    it("should throw HttpServerError if DomainMetrics.create fails", async () => {
      DomainMetricsStub.create.rejects(new Error("DB error"));
      const input = getValidInput();

      try {
        await createDomainMetrics(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal("errMsg_dbErrorWhenCreatingDomainMetrics");
        expect(err.details.message).to.equal("DB error");
      }
    });
  });

  describe("validateData", () => {
    it("should generate new UUID if id is not provided", async () => {
      const input = getValidInput();
      delete input.id;
      await createDomainMetrics(input);
      sinon.assert.calledOnce(newUUIDStub);
    });

    it("should use provided id if present", async () => {
      const input = getValidInput({ id: "existing-id" });
      await createDomainMetrics(input);
      sinon.assert.notCalled(newUUIDStub);
      sinon.assert.calledWith(
        DomainMetricsStub.create,
        sinon.match({ id: "existing-id" }),
      );
    });

    it("should not throw if requiredFields is satisfied", async () => {
      const input = getValidInput();
      await createDomainMetrics(input);
    });

    it("should not overwrite id if already present", async () => {
      const input = getValidInput({ id: "custom-id" });
      await createDomainMetrics(input);
      sinon.assert.notCalled(newUUIDStub);
      sinon.assert.calledWith(
        DomainMetricsStub.create,
        sinon.match({ id: "custom-id" }),
      );
    });

    it("should throw BadRequestError if required field is missing", async () => {
      const input = getValidInput();
      delete input["domainId"];
      try {
        await createDomainMetrics(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include('Field "domainId" is required');
      }
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer with domainMetrics data", async () => {
      const input = getValidInput();
      await createDomainMetrics(input);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });

    it("should throw HttpServerError if ElasticIndexer.indexData fails", async () => {
      ElasticIndexerStub().indexData.rejects(new Error("Elastic error"));
      const input = getValidInput();

      try {
        await createDomainMetrics(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal("errMsg_dbErrorWhenCreatingDomainMetrics");
        expect(err.details.message).to.equal("Elastic error");
      }
    });
  });
});
