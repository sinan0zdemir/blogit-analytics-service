const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getAuthorMetricsById module", () => {
  let sandbox;
  let getAuthorMetricsById;
  let AuthorMetricsStub;

  const fakeId = "uuid-123";
  const fakeData = { id: fakeId, name: "Test AuthorMetrics" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AuthorMetricsStub = {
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

    getAuthorMetricsById = proxyquire(
      "../../../../../src/db-layer/main/AuthorMetrics/utils/getAuthorMetricsById",
      {
        models: { AuthorMetrics: AuthorMetricsStub },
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

  describe("getAuthorMetricsById", () => {
    it("should return getData() for single ID", async () => {
      const result = await getAuthorMetricsById(fakeId);
      expect(result).to.deep.equal(fakeData);
      sinon.assert.calledOnce(AuthorMetricsStub.findOne);
      sinon.assert.calledWith(
        AuthorMetricsStub.findOne,
        sinon.match.has("where", sinon.match.has("id", fakeId)),
      );
    });

    it("should return mapped getData() results for array of IDs", async () => {
      const result = await getAuthorMetricsById(["1", "2"]);
      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);
      sinon.assert.calledOnce(AuthorMetricsStub.findAll);
      sinon.assert.calledWithMatch(AuthorMetricsStub.findAll, {
        where: { id: { [Op.in]: ["1", "2"] } },
      });
    });

    it("should return null if record not found (single ID)", async () => {
      AuthorMetricsStub.findOne.resolves(null);
      const result = await getAuthorMetricsById(fakeId);
      expect(result).to.be.null;
    });

    it("should return null if empty array returned from findAll", async () => {
      AuthorMetricsStub.findAll.resolves([]);
      const result = await getAuthorMetricsById(["a", "b"]);
      expect(result).to.deep.equal([]);
    });

    it("should wrap unexpected errors with HttpServerError (single ID)", async () => {
      AuthorMetricsStub.findOne.rejects(new Error("DB failure"));
      try {
        await getAuthorMetricsById("test");
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingAuthorMetricsById",
        );
        expect(err.details.message).to.equal("DB failure");
      }
    });

    it("should wrap unexpected errors with HttpServerError (array of IDs)", async () => {
      AuthorMetricsStub.findAll.rejects(new Error("array failure"));
      try {
        await getAuthorMetricsById(["fail"]);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingAuthorMetricsById",
        );
        expect(err.details.message).to.equal("array failure");
      }
    });

    it("should return undefined if getData() returns undefined", async () => {
      AuthorMetricsStub.findOne.resolves({ getData: () => undefined });
      const result = await getAuthorMetricsById(fakeId);
      expect(result).to.be.undefined;
    });

    it("should return array of undefineds if getData() returns undefined per item", async () => {
      AuthorMetricsStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);
      const result = await getAuthorMetricsById(["1", "2"]);
      expect(result).to.deep.equal([undefined, undefined]);
    });
  });
});
