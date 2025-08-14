const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getIdListOfPlatformMetricsByField module", () => {
  let sandbox;
  let getIdListOfPlatformMetricsByField;
  let PlatformMetricsStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    PlatformMetricsStub = {
      findAll: sandbox.stub().resolves([{ id: "1" }, { id: "2" }]),
      metricType: "example-type",
    };

    getIdListOfPlatformMetricsByField = proxyquire(
      "../../../../../src/db-layer/main/PlatformMetrics/utils/getIdListOfPlatformMetricsByField",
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

  describe("getIdListOfPlatformMetricsByField", () => {
    it("should return list of IDs when valid field and value is given", async () => {
      PlatformMetricsStub["metricType"] = "string";
      const result = await getIdListOfPlatformMetricsByField(
        "metricType",
        "test-value",
        false,
      );
      expect(result).to.deep.equal(["1", "2"]);
      sinon.assert.calledOnce(PlatformMetricsStub.findAll);
    });

    it("should return list of IDs using Op.contains if isArray is true", async () => {
      PlatformMetricsStub["metricType"] = "string";
      const result = await getIdListOfPlatformMetricsByField(
        "metricType",
        "val",
        true,
      );
      const call = PlatformMetricsStub.findAll.getCall(0);
      expect(call.args[0].where["metricType"][Op.contains]).to.include("val");
    });

    it("should throw BadRequestError if field name is invalid", async () => {
      try {
        await getIdListOfPlatformMetricsByField("nonexistentField", "x", false);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field name");
      }
    });

    it("should throw BadRequestError if field value has wrong type", async () => {
      PlatformMetricsStub["metricType"] = 123; // expects number

      try {
        await getIdListOfPlatformMetricsByField(
          "metricType",
          "wrong-type",
          false,
        );
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field value type");
      }
    });

    it("should throw NotFoundError if no records are found", async () => {
      PlatformMetricsStub.findAll.resolves([]);
      PlatformMetricsStub["metricType"] = "string";

      try {
        await getIdListOfPlatformMetricsByField("metricType", "nomatch", false);
        throw new Error("Expected NotFoundError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("NotFoundError");
        expect(err.details.message).to.include(
          "PlatformMetrics with the specified criteria not found",
        );
      }
    });

    it("should wrap findAll error in HttpServerError", async () => {
      PlatformMetricsStub.findAll.rejects(new Error("query failed"));
      PlatformMetricsStub["metricType"] = "string";

      try {
        await getIdListOfPlatformMetricsByField("metricType", "test", false);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.message).to.equal("query failed");
      }
    });
  });
});
