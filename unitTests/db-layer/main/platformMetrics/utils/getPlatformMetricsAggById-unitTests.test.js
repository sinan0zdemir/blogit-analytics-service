const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getPlatformMetricsAggById module", () => {
  let sandbox;
  let getPlatformMetricsAggById;
  let PlatformMetricsStub;

  const fakeId = "uuid-123";
  const fakeData = { id: fakeId, name: "Test PlatformMetrics" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    PlatformMetricsStub = {
      findOne: sandbox.stub().resolves({ getData: () => fakeData }),
      findAll: sandbox
        .stub()
        .resolves([
          { getData: () => ({ id: "1", name: "Item 1" }) },
          { getData: () => ({ id: "2", name: "Item 2" }) },
        ]),
      getCqrsJoins: sandbox.stub().resolves(),
    };

    getPlatformMetricsAggById = proxyquire(
      "../../../../../src/db-layer/main/PlatformMetrics/utils/getPlatformMetricsAggById",
      {
        models: { PlatformMetrics: PlatformMetricsStub },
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

  describe("getPlatformMetricsAggById", () => {
    it("should return getData() with includes for single ID", async () => {
      const result = await getPlatformMetricsAggById(fakeId);
      expect(result).to.deep.equal(fakeData);
      sinon.assert.calledOnce(PlatformMetricsStub.findOne);
      sinon.assert.calledOnce(PlatformMetricsStub.getCqrsJoins);
    });

    it("should return mapped getData() for array of IDs", async () => {
      const result = await getPlatformMetricsAggById(["1", "2"]);
      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);
      sinon.assert.calledOnce(PlatformMetricsStub.findAll);
      sinon.assert.calledOnce(PlatformMetricsStub.getCqrsJoins);
    });

    it("should return null if not found for single ID", async () => {
      PlatformMetricsStub.findOne.resolves(null);
      const result = await getPlatformMetricsAggById(fakeId);
      expect(result).to.equal(null);
    });

    it("should return empty array if input is array but no results", async () => {
      PlatformMetricsStub.findAll.resolves([]);
      const result = await getPlatformMetricsAggById(["nope"]);
      expect(result).to.deep.equal([]);
    });

    it("should return undefined if getData returns undefined in array items", async () => {
      PlatformMetricsStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);
      const result = await getPlatformMetricsAggById(["1", "2"]);
      expect(result).to.deep.equal([undefined, undefined]);
    });

    it("should return undefined if getData returns undefined in single ID", async () => {
      PlatformMetricsStub.findOne.resolves({ getData: () => undefined });
      const result = await getPlatformMetricsAggById(fakeId);
      expect(result).to.be.undefined;
    });

    it("should throw HttpServerError on unexpected error (findOne)", async () => {
      PlatformMetricsStub.findOne.rejects(new Error("fail"));
      try {
        await getPlatformMetricsAggById(fakeId);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingPlatformMetricsAggById",
        );
        expect(err.details.message).to.equal("fail");
      }
    });

    it("should throw HttpServerError on unexpected error (findAll)", async () => {
      PlatformMetricsStub.findAll.rejects(new Error("all fail"));
      try {
        await getPlatformMetricsAggById(["1"]);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingPlatformMetricsAggById",
        );
        expect(err.details.message).to.equal("all fail");
      }
    });

    it("should throw HttpServerError if getCqrsJoins fails", async () => {
      PlatformMetricsStub.getCqrsJoins.rejects(new Error("joins fail"));
      try {
        await getPlatformMetricsAggById(fakeId);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingPlatformMetricsAggById",
        );
        expect(err.details.message).to.equal("joins fail");
      }
    });
  });
});
