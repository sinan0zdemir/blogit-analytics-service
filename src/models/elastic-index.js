const { ElasticIndexer } = require("serviceCommon");
const { hexaLogger } = require("common");

const analyticsEventMapping = {
  id: { type: "keyword" },
  _owner: { type: "keyword" },
  eventType: { type: "keyword", index: true },
  eventType_: { type: "keyword" },
  entityType: { type: "keyword", index: true },
  entityType_: { type: "keyword" },
  entityId: { type: "keyword", index: true },
  userId: { type: "keyword", index: true },
  eventTimestamp: { type: "date", index: true },
  details: { type: "object", enabled: false },
  isActive: { type: "boolean" },
  recordVersion: { type: "integer" },
  createdAt: { type: "date" },
  updatedAt: { type: "date" },
};
const articleMetricsMapping = {
  id: { type: "keyword" },
  _owner: { type: "keyword" },
  articleId: { type: "keyword", index: true },
  metricType: { type: "keyword", index: true },
  metricType_: { type: "keyword" },
  periodStart: { type: "date", index: true },
  value: { type: "double", index: false },
  isActive: { type: "boolean" },
  recordVersion: { type: "integer" },
  createdAt: { type: "date" },
  updatedAt: { type: "date" },
};
const authorMetricsMapping = {
  id: { type: "keyword" },
  _owner: { type: "keyword" },
  authorId: { type: "keyword", index: true },
  metricType: { type: "keyword", index: true },
  metricType_: { type: "keyword" },
  periodStart: { type: "date", index: true },
  value: { type: "double", index: false },
  isActive: { type: "boolean" },
  recordVersion: { type: "integer" },
  createdAt: { type: "date" },
  updatedAt: { type: "date" },
};
const domainMetricsMapping = {
  id: { type: "keyword" },
  _owner: { type: "keyword" },
  domainId: { type: "keyword", index: true },
  metricType: { type: "keyword", index: true },
  metricType_: { type: "keyword" },
  periodStart: { type: "date", index: true },
  value: { type: "double", index: false },
  isActive: { type: "boolean" },
  recordVersion: { type: "integer" },
  createdAt: { type: "date" },
  updatedAt: { type: "date" },
};
const platformMetricsMapping = {
  id: { type: "keyword" },
  _owner: { type: "keyword" },
  metricType: { type: "keyword", index: true },
  metricType_: { type: "keyword" },
  periodStart: { type: "date", index: true },
  value: { type: "double", index: false },
  isActive: { type: "boolean" },
  recordVersion: { type: "integer" },
  createdAt: { type: "date" },
  updatedAt: { type: "date" },
};

const updateElasticIndexMappings = async () => {
  try {
    ElasticIndexer.addMapping("analyticsEvent", analyticsEventMapping);
    await new ElasticIndexer("analyticsEvent").updateMapping(
      analyticsEventMapping,
    );
    ElasticIndexer.addMapping("articleMetrics", articleMetricsMapping);
    await new ElasticIndexer("articleMetrics").updateMapping(
      articleMetricsMapping,
    );
    ElasticIndexer.addMapping("authorMetrics", authorMetricsMapping);
    await new ElasticIndexer("authorMetrics").updateMapping(
      authorMetricsMapping,
    );
    ElasticIndexer.addMapping("domainMetrics", domainMetricsMapping);
    await new ElasticIndexer("domainMetrics").updateMapping(
      domainMetricsMapping,
    );
    ElasticIndexer.addMapping("platformMetrics", platformMetricsMapping);
    await new ElasticIndexer("platformMetrics").updateMapping(
      platformMetricsMapping,
    );
  } catch (err) {
    hexaLogger.insertError(
      "UpdateElasticIndexMappingsError",
      { function: "updateElasticIndexMappings" },
      "elastic-index.js->updateElasticIndexMappings",
      err,
    );
  }
};

module.exports = updateElasticIndexMappings;
