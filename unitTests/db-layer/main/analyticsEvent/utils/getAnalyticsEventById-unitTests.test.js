const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getAnalyticsEventById module", () => {
  let sandbox;
  let getAnalyticsEventById;
  let AnalyticsEventStub;

  const fakeId = "uuid-123";
  const fakeData = { id: fakeId, name: "Test AnalyticsEvent" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AnalyticsEventStub = {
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

    getAnalyticsEventById = proxyquire(
      "../../../../../src/db-layer/main/AnalyticsEvent/utils/getAnalyticsEventById",
      {
        models: { AnalyticsEvent: AnalyticsEventStub },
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

  describe("getAnalyticsEventById", () => {
    it("should return getData() for single ID", async () => {
      const result = await getAnalyticsEventById(fakeId);
      expect(result).to.deep.equal(fakeData);
      sinon.assert.calledOnce(AnalyticsEventStub.findOne);
      sinon.assert.calledWith(
        AnalyticsEventStub.findOne,
        sinon.match.has("where", sinon.match.has("id", fakeId)),
      );
    });

    it("should return mapped getData() results for array of IDs", async () => {
      const result = await getAnalyticsEventById(["1", "2"]);
      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);
      sinon.assert.calledOnce(AnalyticsEventStub.findAll);
      sinon.assert.calledWithMatch(AnalyticsEventStub.findAll, {
        where: { id: { [Op.in]: ["1", "2"] } },
      });
    });

    it("should return null if record not found (single ID)", async () => {
      AnalyticsEventStub.findOne.resolves(null);
      const result = await getAnalyticsEventById(fakeId);
      expect(result).to.be.null;
    });

    it("should return null if empty array returned from findAll", async () => {
      AnalyticsEventStub.findAll.resolves([]);
      const result = await getAnalyticsEventById(["a", "b"]);
      expect(result).to.deep.equal([]);
    });

    it("should wrap unexpected errors with HttpServerError (single ID)", async () => {
      AnalyticsEventStub.findOne.rejects(new Error("DB failure"));
      try {
        await getAnalyticsEventById("test");
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingAnalyticsEventById",
        );
        expect(err.details.message).to.equal("DB failure");
      }
    });

    it("should wrap unexpected errors with HttpServerError (array of IDs)", async () => {
      AnalyticsEventStub.findAll.rejects(new Error("array failure"));
      try {
        await getAnalyticsEventById(["fail"]);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingAnalyticsEventById",
        );
        expect(err.details.message).to.equal("array failure");
      }
    });

    it("should return undefined if getData() returns undefined", async () => {
      AnalyticsEventStub.findOne.resolves({ getData: () => undefined });
      const result = await getAnalyticsEventById(fakeId);
      expect(result).to.be.undefined;
    });

    it("should return array of undefineds if getData() returns undefined per item", async () => {
      AnalyticsEventStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);
      const result = await getAnalyticsEventById(["1", "2"]);
      expect(result).to.deep.equal([undefined, undefined]);
    });
  });
});
