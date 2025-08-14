const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getDomainMetricsByDomainId module", () => {
  let sandbox;
  let getDomainMetricsByDomainId;
  let DomainMetricsStub;

  const mockData = { id: "123", name: "Test DomainMetrics" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    DomainMetricsStub = {
      findOne: sandbox.stub().resolves({
        getData: () => mockData,
      }),
    };

    getDomainMetricsByDomainId = proxyquire(
      "../../../../../src/db-layer/main/DomainMetrics/utils/getDomainMetricsByDomainId",
      {
        models: { DomainMetrics: DomainMetricsStub },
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

  describe("getDomainMetricsByDomainId", () => {
    it("should return getData() if domainMetrics is found", async () => {
      const result = await getDomainMetricsByDomainId("some-key");
      expect(result).to.deep.equal(mockData);
      sinon.assert.calledOnce(DomainMetricsStub.findOne);
      sinon.assert.calledWithMatch(DomainMetricsStub.findOne, {
        where: { domainId: "some-key" },
      });
    });

    it("should return null if domainMetrics is not found", async () => {
      DomainMetricsStub.findOne.resolves(null);
      const result = await getDomainMetricsByDomainId("missing-key");
      expect(result).to.equal(null);
    });

    it("should return undefined if getData returns undefined", async () => {
      DomainMetricsStub.findOne.resolves({ getData: () => undefined });
      const result = await getDomainMetricsByDomainId("key");
      expect(result).to.be.undefined;
    });

    it("should throw HttpServerError if findOne throws", async () => {
      DomainMetricsStub.findOne.rejects(new Error("db failure"));

      try {
        await getDomainMetricsByDomainId("key");
        throw new Error("Expected to throw");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingDomainMetricsByDomainId",
        );
        expect(err.details.message).to.equal("db failure");
      }
    });
  });
});
