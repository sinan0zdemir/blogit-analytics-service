const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//For these tests to work we need to export GetAnalyticsEventRestController also from file getanalyticsevent.js
describe("GetAnalyticsEventRestController", () => {
  let GetAnalyticsEventRestController, getAnalyticsEvent;
  let GetAnalyticsEventManagerStub, processRequestStub;
  let req, res, next;

  beforeEach(() => {
    req = { requestId: "req-456" };
    res = {
      status: sinon.stub().returnsThis(),
      send: sinon.stub(),
    };
    next = sinon.stub();

    // Stub for GetAnalyticsEventManager constructor
    GetAnalyticsEventManagerStub = sinon.stub();

    // Stub for processRequest inherited from RestController
    processRequestStub = sinon.stub();

    // Proxyquire module under test with mocks
    ({ GetAnalyticsEventRestController, getAnalyticsEvent } = proxyquire(
      "../../../src/controllers-layer/rest-layer/main/analyticsEvent/get-analyticsevent.js",
      {
        serviceCommon: {
          HexaLogTypes: {},
          hexaLogger: { insertInfo: sinon.stub(), insertError: sinon.stub() },
        },
        managers: {
          GetAnalyticsEventManager: GetAnalyticsEventManagerStub,
        },
        "../../AnalyticsServiceRestController": class {
          constructor(name, routeName, _req, _res, _next) {
            this.name = name;
            this.routeName = routeName;
            this._req = _req;
            this._res = _res;
            this._next = _next;
            this.processRequest = processRequestStub;
          }
        },
      },
    ));
  });

  afterEach(() => {
    sinon.restore();
  });

  describe("GetAnalyticsEventRestController class", () => {
    it("should extend RestController with correct values", () => {
      const controller = new GetAnalyticsEventRestController(req, res, next);

      expect(controller.name).to.equal("getAnalyticsEvent");
      expect(controller.routeName).to.equal("getanalyticsevent");
      expect(controller.dataName).to.equal("analyticsEvent");
      expect(controller.crudType).to.equal("get");
      expect(controller.status).to.equal(200);
      expect(controller.httpMethod).to.equal("GET");
    });

    it("should create GetAnalyticsEventManager in createApiManager()", () => {
      const controller = new GetAnalyticsEventRestController(req, res, next);
      controller._req = req;

      controller.createApiManager();

      expect(GetAnalyticsEventManagerStub.calledOnceWithExactly(req, "rest")).to
        .be.true;
    });
  });

  describe("getAnalyticsEvent function", () => {
    it("should create instance and call processRequest", async () => {
      await getAnalyticsEvent(req, res, next);

      expect(processRequestStub.calledOnce).to.be.true;
    });
  });
});
