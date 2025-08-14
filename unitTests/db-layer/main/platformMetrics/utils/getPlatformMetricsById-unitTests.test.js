const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getPlatformMetricsById module", () => {
  let sandbox;
  let getPlatformMetricsById;
  let PlatformMetricsStub;

  const fakeId = "uuid-123";
  const fakeData = { id: fakeId, name: "Test PlatformMetrics" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    PlatformMetricsStub = {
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

    getPlatformMetricsById = proxyquire(
      "../../../../../src/db-layer/main/PlatformMetrics/utils/getPlatformMetricsById",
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

  describe("getPlatformMetricsById", () => {
    it("should return getData() for single ID", async () => {
      const result = await getPlatformMetricsById(fakeId);
      expect(result).to.deep.equal(fakeData);
      sinon.assert.calledOnce(PlatformMetricsStub.findOne);
      sinon.assert.calledWith(
        PlatformMetricsStub.findOne,
        sinon.match.has("where", sinon.match.has("id", fakeId)),
      );
    });

    it("should return mapped getData() results for array of IDs", async () => {
      const result = await getPlatformMetricsById(["1", "2"]);
      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);
      sinon.assert.calledOnce(PlatformMetricsStub.findAll);
      sinon.assert.calledWithMatch(PlatformMetricsStub.findAll, {
        where: { id: { [Op.in]: ["1", "2"] } },
      });
    });

    it("should return null if record not found (single ID)", async () => {
      PlatformMetricsStub.findOne.resolves(null);
      const result = await getPlatformMetricsById(fakeId);
      expect(result).to.be.null;
    });

    it("should return null if empty array returned from findAll", async () => {
      PlatformMetricsStub.findAll.resolves([]);
      const result = await getPlatformMetricsById(["a", "b"]);
      expect(result).to.deep.equal([]);
    });

    it("should wrap unexpected errors with HttpServerError (single ID)", async () => {
      PlatformMetricsStub.findOne.rejects(new Error("DB failure"));
      try {
        await getPlatformMetricsById("test");
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingPlatformMetricsById",
        );
        expect(err.details.message).to.equal("DB failure");
      }
    });

    it("should wrap unexpected errors with HttpServerError (array of IDs)", async () => {
      PlatformMetricsStub.findAll.rejects(new Error("array failure"));
      try {
        await getPlatformMetricsById(["fail"]);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingPlatformMetricsById",
        );
        expect(err.details.message).to.equal("array failure");
      }
    });

    it("should return undefined if getData() returns undefined", async () => {
      PlatformMetricsStub.findOne.resolves({ getData: () => undefined });
      const result = await getPlatformMetricsById(fakeId);
      expect(result).to.be.undefined;
    });

    it("should return array of undefineds if getData() returns undefined per item", async () => {
      PlatformMetricsStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);
      const result = await getPlatformMetricsById(["1", "2"]);
      expect(result).to.deep.equal([undefined, undefined]);
    });
  });
});
