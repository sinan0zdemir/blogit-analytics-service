const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("createAnalyticsEvent module", () => {
  let sandbox;
  let createAnalyticsEvent;
  let AnalyticsEventStub, ElasticIndexerStub, newUUIDStub;

  const fakeId = "uuid-123";
  const baseValidInput = {
    eventType: "eventType_val",
    eventTimestamp: "eventTimestamp_val",
  };
  const mockCreatedAnalyticsEvent = {
    getData: () => ({ id: fakeId, ...baseValidInput }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AnalyticsEventStub = {
      create: sandbox.stub().resolves(mockCreatedAnalyticsEvent),
    };

    ElasticIndexerStub = sandbox.stub().returns({
      indexData: sandbox.stub().resolves(),
    });

    newUUIDStub = sandbox.stub().returns(fakeId);

    createAnalyticsEvent = proxyquire(
      "../../../../../src/db-layer/main/AnalyticsEvent/utils/createAnalyticsEvent",
      {
        models: { AnalyticsEvent: AnalyticsEventStub },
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

  describe("createAnalyticsEvent", () => {
    it("should create AnalyticsEvent and index to elastic if valid data", async () => {
      const input = getValidInput();
      const result = await createAnalyticsEvent(input);

      expect(result).to.deep.equal({ id: fakeId, ...baseValidInput });
      sinon.assert.calledOnce(AnalyticsEventStub.create);
      sinon.assert.calledOnce(ElasticIndexerStub);
    });

    it("should throw HttpServerError if AnalyticsEvent.create fails", async () => {
      AnalyticsEventStub.create.rejects(new Error("DB error"));
      const input = getValidInput();

      try {
        await createAnalyticsEvent(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenCreatingAnalyticsEvent",
        );
        expect(err.details.message).to.equal("DB error");
      }
    });
  });

  describe("validateData", () => {
    it("should generate new UUID if id is not provided", async () => {
      const input = getValidInput();
      delete input.id;
      await createAnalyticsEvent(input);
      sinon.assert.calledOnce(newUUIDStub);
    });

    it("should use provided id if present", async () => {
      const input = getValidInput({ id: "existing-id" });
      await createAnalyticsEvent(input);
      sinon.assert.notCalled(newUUIDStub);
      sinon.assert.calledWith(
        AnalyticsEventStub.create,
        sinon.match({ id: "existing-id" }),
      );
    });

    it("should not throw if requiredFields is satisfied", async () => {
      const input = getValidInput();
      await createAnalyticsEvent(input);
    });

    it("should not overwrite id if already present", async () => {
      const input = getValidInput({ id: "custom-id" });
      await createAnalyticsEvent(input);
      sinon.assert.notCalled(newUUIDStub);
      sinon.assert.calledWith(
        AnalyticsEventStub.create,
        sinon.match({ id: "custom-id" }),
      );
    });

    it("should throw BadRequestError if required field is missing", async () => {
      const input = getValidInput();
      delete input["eventType"];
      try {
        await createAnalyticsEvent(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include('Field "eventType" is required');
      }
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer with analyticsEvent data", async () => {
      const input = getValidInput();
      await createAnalyticsEvent(input);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });

    it("should throw HttpServerError if ElasticIndexer.indexData fails", async () => {
      ElasticIndexerStub().indexData.rejects(new Error("Elastic error"));
      const input = getValidInput();

      try {
        await createAnalyticsEvent(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenCreatingAnalyticsEvent",
        );
        expect(err.details.message).to.equal("Elastic error");
      }
    });
  });
});
