const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getIdListOfDomainMetricsByField module", () => {
  let sandbox;
  let getIdListOfDomainMetricsByField;
  let DomainMetricsStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    DomainMetricsStub = {
      findAll: sandbox.stub().resolves([{ id: "1" }, { id: "2" }]),
      domainId: "example-type",
    };

    getIdListOfDomainMetricsByField = proxyquire(
      "../../../../../src/db-layer/main/DomainMetrics/utils/getIdListOfDomainMetricsByField",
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
          BadRequestError: class BadRequestError extends Error {
            constructor(msg) {
              super(msg);
              this.name = "BadRequestError";
            }
          },
          NotFoundError: class NotFoundError extends Error {
            constructor(msg) {
              super(msg);
              this.name = "NotFoundError";
            }
          },
        },
        sequelize: { Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getIdListOfDomainMetricsByField", () => {
    it("should return list of IDs when valid field and value is given", async () => {
      DomainMetricsStub["domainId"] = "string";
      const result = await getIdListOfDomainMetricsByField(
        "domainId",
        "test-value",
        false,
      );
      expect(result).to.deep.equal(["1", "2"]);
      sinon.assert.calledOnce(DomainMetricsStub.findAll);
    });

    it("should return list of IDs using Op.contains if isArray is true", async () => {
      DomainMetricsStub["domainId"] = "string";
      const result = await getIdListOfDomainMetricsByField(
        "domainId",
        "val",
        true,
      );
      const call = DomainMetricsStub.findAll.getCall(0);
      expect(call.args[0].where["domainId"][Op.contains]).to.include("val");
    });

    it("should throw BadRequestError if field name is invalid", async () => {
      try {
        await getIdListOfDomainMetricsByField("nonexistentField", "x", false);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field name");
      }
    });

    it("should throw BadRequestError if field value has wrong type", async () => {
      DomainMetricsStub["domainId"] = 123; // expects number

      try {
        await getIdListOfDomainMetricsByField("domainId", "wrong-type", false);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field value type");
      }
    });

    it("should throw NotFoundError if no records are found", async () => {
      DomainMetricsStub.findAll.resolves([]);
      DomainMetricsStub["domainId"] = "string";

      try {
        await getIdListOfDomainMetricsByField("domainId", "nomatch", false);
        throw new Error("Expected NotFoundError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("NotFoundError");
        expect(err.details.message).to.include(
          "DomainMetrics with the specified criteria not found",
        );
      }
    });

    it("should wrap findAll error in HttpServerError", async () => {
      DomainMetricsStub.findAll.rejects(new Error("query failed"));
      DomainMetricsStub["domainId"] = "string";

      try {
        await getIdListOfDomainMetricsByField("domainId", "test", false);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.message).to.equal("query failed");
      }
    });
  });
});
