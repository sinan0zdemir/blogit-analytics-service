const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getAuthorMetricsListByQuery module", () => {
  let sandbox;
  let getAuthorMetricsListByQuery;
  let AuthorMetricsStub;

  const fakeList = [
    { getData: () => ({ id: "1", name: "Item 1" }) },
    { getData: () => ({ id: "2", name: "Item 2" }) },
  ];

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AuthorMetricsStub = {
      findAll: sandbox.stub().resolves(fakeList),
    };

    getAuthorMetricsListByQuery = proxyquire(
      "../../../../../src/db-layer/main/AuthorMetrics/utils/getAuthorMetricsListByQuery",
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

  describe("getAuthorMetricsListByQuery", () => {
    it("should return list of getData() results if query is valid", async () => {
      const result = await getAuthorMetricsListByQuery({ isActive: true });

      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);

      sinon.assert.calledOnce(AuthorMetricsStub.findAll);
      sinon.assert.calledWithMatch(AuthorMetricsStub.findAll, {
        where: { isActive: true },
      });
    });

    it("should return [] if findAll returns null", async () => {
      AuthorMetricsStub.findAll.resolves(null);

      const result = await getAuthorMetricsListByQuery({ active: false });
      expect(result).to.deep.equal([]);
    });

    it("should return [] if findAll returns empty array", async () => {
      AuthorMetricsStub.findAll.resolves([]);

      const result = await getAuthorMetricsListByQuery({ clientId: "xyz" });
      expect(result).to.deep.equal([]);
    });

    it("should return list of undefineds if getData() returns undefined", async () => {
      AuthorMetricsStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);

      const result = await getAuthorMetricsListByQuery({ active: true });
      expect(result).to.deep.equal([undefined, undefined]);
    });

    it("should throw BadRequestError if query is undefined", async () => {
      try {
        await getAuthorMetricsListByQuery(undefined);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw BadRequestError if query is not an object", async () => {
      try {
        await getAuthorMetricsListByQuery("not-an-object");
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw HttpServerError if findAll fails", async () => {
      AuthorMetricsStub.findAll.rejects(new Error("findAll failed"));

      try {
        await getAuthorMetricsListByQuery({ some: "query" });
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingAuthorMetricsListByQuery",
        );
        expect(err.details.message).to.equal("findAll failed");
      }
    });
  });
});
