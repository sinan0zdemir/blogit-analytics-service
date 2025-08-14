const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getPlatformMetricsListByQuery module", () => {
  let sandbox;
  let getPlatformMetricsListByQuery;
  let PlatformMetricsStub;

  const fakeList = [
    { getData: () => ({ id: "1", name: "Item 1" }) },
    { getData: () => ({ id: "2", name: "Item 2" }) },
  ];

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    PlatformMetricsStub = {
      findAll: sandbox.stub().resolves(fakeList),
    };

    getPlatformMetricsListByQuery = proxyquire(
      "../../../../../src/db-layer/main/PlatformMetrics/utils/getPlatformMetricsListByQuery",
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

  describe("getPlatformMetricsListByQuery", () => {
    it("should return list of getData() results if query is valid", async () => {
      const result = await getPlatformMetricsListByQuery({ isActive: true });

      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);

      sinon.assert.calledOnce(PlatformMetricsStub.findAll);
      sinon.assert.calledWithMatch(PlatformMetricsStub.findAll, {
        where: { isActive: true },
      });
    });

    it("should return [] if findAll returns null", async () => {
      PlatformMetricsStub.findAll.resolves(null);

      const result = await getPlatformMetricsListByQuery({ active: false });
      expect(result).to.deep.equal([]);
    });

    it("should return [] if findAll returns empty array", async () => {
      PlatformMetricsStub.findAll.resolves([]);

      const result = await getPlatformMetricsListByQuery({ clientId: "xyz" });
      expect(result).to.deep.equal([]);
    });

    it("should return list of undefineds if getData() returns undefined", async () => {
      PlatformMetricsStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);

      const result = await getPlatformMetricsListByQuery({ active: true });
      expect(result).to.deep.equal([undefined, undefined]);
    });

    it("should throw BadRequestError if query is undefined", async () => {
      try {
        await getPlatformMetricsListByQuery(undefined);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw BadRequestError if query is not an object", async () => {
      try {
        await getPlatformMetricsListByQuery("not-an-object");
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw HttpServerError if findAll fails", async () => {
      PlatformMetricsStub.findAll.rejects(new Error("findAll failed"));

      try {
        await getPlatformMetricsListByQuery({ some: "query" });
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingPlatformMetricsListByQuery",
        );
        expect(err.details.message).to.equal("findAll failed");
      }
    });
  });
});
