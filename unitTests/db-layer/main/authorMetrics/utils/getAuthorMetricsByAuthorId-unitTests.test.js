const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getAuthorMetricsByAuthorId module", () => {
  let sandbox;
  let getAuthorMetricsByAuthorId;
  let AuthorMetricsStub;

  const mockData = { id: "123", name: "Test AuthorMetrics" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AuthorMetricsStub = {
      findOne: sandbox.stub().resolves({
        getData: () => mockData,
      }),
    };

    getAuthorMetricsByAuthorId = proxyquire(
      "../../../../../src/db-layer/main/AuthorMetrics/utils/getAuthorMetricsByAuthorId",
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
        sequelize: { Op: require("sequelize").Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getAuthorMetricsByAuthorId", () => {
    it("should return getData() if authorMetrics is found", async () => {
      const result = await getAuthorMetricsByAuthorId("some-key");
      expect(result).to.deep.equal(mockData);
      sinon.assert.calledOnce(AuthorMetricsStub.findOne);
      sinon.assert.calledWithMatch(AuthorMetricsStub.findOne, {
        where: { authorId: "some-key" },
      });
    });

    it("should return null if authorMetrics is not found", async () => {
      AuthorMetricsStub.findOne.resolves(null);
      const result = await getAuthorMetricsByAuthorId("missing-key");
      expect(result).to.equal(null);
    });

    it("should return undefined if getData returns undefined", async () => {
      AuthorMetricsStub.findOne.resolves({ getData: () => undefined });
      const result = await getAuthorMetricsByAuthorId("key");
      expect(result).to.be.undefined;
    });

    it("should throw HttpServerError if findOne throws", async () => {
      AuthorMetricsStub.findOne.rejects(new Error("db failure"));

      try {
        await getAuthorMetricsByAuthorId("key");
        throw new Error("Expected to throw");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingAuthorMetricsByAuthorId",
        );
        expect(err.details.message).to.equal("db failure");
      }
    });
  });
});
