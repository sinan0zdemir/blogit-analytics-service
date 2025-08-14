const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getIdListOfAuthorMetricsByField module", () => {
  let sandbox;
  let getIdListOfAuthorMetricsByField;
  let AuthorMetricsStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    AuthorMetricsStub = {
      findAll: sandbox.stub().resolves([{ id: "1" }, { id: "2" }]),
      authorId: "example-type",
    };

    getIdListOfAuthorMetricsByField = proxyquire(
      "../../../../../src/db-layer/main/AuthorMetrics/utils/getIdListOfAuthorMetricsByField",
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

  describe("getIdListOfAuthorMetricsByField", () => {
    it("should return list of IDs when valid field and value is given", async () => {
      AuthorMetricsStub["authorId"] = "string";
      const result = await getIdListOfAuthorMetricsByField(
        "authorId",
        "test-value",
        false,
      );
      expect(result).to.deep.equal(["1", "2"]);
      sinon.assert.calledOnce(AuthorMetricsStub.findAll);
    });

    it("should return list of IDs using Op.contains if isArray is true", async () => {
      AuthorMetricsStub["authorId"] = "string";
      const result = await getIdListOfAuthorMetricsByField(
        "authorId",
        "val",
        true,
      );
      const call = AuthorMetricsStub.findAll.getCall(0);
      expect(call.args[0].where["authorId"][Op.contains]).to.include("val");
    });

    it("should throw BadRequestError if field name is invalid", async () => {
      try {
        await getIdListOfAuthorMetricsByField("nonexistentField", "x", false);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field name");
      }
    });

    it("should throw BadRequestError if field value has wrong type", async () => {
      AuthorMetricsStub["authorId"] = 123; // expects number

      try {
        await getIdListOfAuthorMetricsByField("authorId", "wrong-type", false);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field value type");
      }
    });

    it("should throw NotFoundError if no records are found", async () => {
      AuthorMetricsStub.findAll.resolves([]);
      AuthorMetricsStub["authorId"] = "string";

      try {
        await getIdListOfAuthorMetricsByField("authorId", "nomatch", false);
        throw new Error("Expected NotFoundError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("NotFoundError");
        expect(err.details.message).to.include(
          "AuthorMetrics with the specified criteria not found",
        );
      }
    });

    it("should wrap findAll error in HttpServerError", async () => {
      AuthorMetricsStub.findAll.rejects(new Error("query failed"));
      AuthorMetricsStub["authorId"] = "string";

      try {
        await getIdListOfAuthorMetricsByField("authorId", "test", false);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.message).to.equal("query failed");
      }
    });
  });
});
