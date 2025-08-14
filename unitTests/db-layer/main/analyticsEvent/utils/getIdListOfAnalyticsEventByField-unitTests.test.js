const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getIdListOfAnalyticsEventByField module", () => {
  let sandbox;
  let getIdListOfAnalyticsEventByField;
  let AnalyticsEventStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AnalyticsEventStub = {
      findAll: sandbox.stub().resolves([{ id: "1" }, { id: "2" }]),
      eventType: "example-type",
    };

    getIdListOfAnalyticsEventByField = proxyquire(
      "../../../../../src/db-layer/main/AnalyticsEvent/utils/getIdListOfAnalyticsEventByField",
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

  describe("getIdListOfAnalyticsEventByField", () => {
    it("should return list of IDs when valid field and value is given", async () => {
      AnalyticsEventStub["eventType"] = "string";
      const result = await getIdListOfAnalyticsEventByField(
        "eventType",
        "test-value",
        false,
      );
      expect(result).to.deep.equal(["1", "2"]);
      sinon.assert.calledOnce(AnalyticsEventStub.findAll);
    });

    it("should return list of IDs using Op.contains if isArray is true", async () => {
      AnalyticsEventStub["eventType"] = "string";
      const result = await getIdListOfAnalyticsEventByField(
        "eventType",
        "val",
        true,
      );
      const call = AnalyticsEventStub.findAll.getCall(0);
      expect(call.args[0].where["eventType"][Op.contains]).to.include("val");
    });

    it("should throw BadRequestError if field name is invalid", async () => {
      try {
        await getIdListOfAnalyticsEventByField("nonexistentField", "x", false);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field name");
      }
    });

    it("should throw BadRequestError if field value has wrong type", async () => {
      AnalyticsEventStub["eventType"] = 123; // expects number

      try {
        await getIdListOfAnalyticsEventByField(
          "eventType",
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
      AnalyticsEventStub.findAll.resolves([]);
      AnalyticsEventStub["eventType"] = "string";

      try {
        await getIdListOfAnalyticsEventByField("eventType", "nomatch", false);
        throw new Error("Expected NotFoundError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("NotFoundError");
        expect(err.details.message).to.include(
          "AnalyticsEvent with the specified criteria not found",
        );
      }
    });

    it("should wrap findAll error in HttpServerError", async () => {
      AnalyticsEventStub.findAll.rejects(new Error("query failed"));
      AnalyticsEventStub["eventType"] = "string";

      try {
        await getIdListOfAnalyticsEventByField("eventType", "test", false);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.message).to.equal("query failed");
      }
    });
  });
});
