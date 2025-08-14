const { DataTypes } = require("sequelize");
const { getEnumValue } = require("serviceCommon");
const { ElasticIndexer } = require("serviceCommon");
const updateElasticIndexMappings = require("./elastic-index");
const { hexaLogger } = require("common");

const AnalyticsEvent = require("./analyticsEvent");
const ArticleMetrics = require("./articleMetrics");
const AuthorMetrics = require("./authorMetrics");
const DomainMetrics = require("./domainMetrics");
const PlatformMetrics = require("./platformMetrics");

AnalyticsEvent.prototype.getData = function () {
  const data = this.dataValues;

  for (const key of Object.keys(data)) {
    if (key.startsWith("json_")) {
      data[key] = JSON.parse(data[key]);
      const newKey = key.slice(5);
      data[newKey] = data[key];
      delete data[key];
    }
  }

  // set enum Index and enum value
  const eventTypeOptions = [
    "view",
    "like",
    "purchase",
    "payout",
    "comment",
    "bookmark",
    "follow",
    "refund",
    "earn",
    "moderation",
    "login",
    "register",
    "stripeEvent",
    "other",
  ];
  const dataTypeeventTypeAnalyticsEvent = typeof data.eventType;
  const enumIndexeventTypeAnalyticsEvent =
    dataTypeeventTypeAnalyticsEvent === "string"
      ? eventTypeOptions.indexOf(data.eventType)
      : data.eventType;
  data.eventType_idx = enumIndexeventTypeAnalyticsEvent;
  data.eventType =
    enumIndexeventTypeAnalyticsEvent > -1
      ? eventTypeOptions[enumIndexeventTypeAnalyticsEvent]
      : undefined;
  // set enum Index and enum value
  const entityTypeOptions = [
    "article",
    "author",
    "domain",
    "platform",
    "user",
    "comment",
    "payout",
    "order",
    "earning",
    "moderation",
    "other",
  ];
  const dataTypeentityTypeAnalyticsEvent = typeof data.entityType;
  const enumIndexentityTypeAnalyticsEvent =
    dataTypeentityTypeAnalyticsEvent === "string"
      ? entityTypeOptions.indexOf(data.entityType)
      : data.entityType;
  data.entityType_idx = enumIndexentityTypeAnalyticsEvent;
  data.entityType =
    enumIndexentityTypeAnalyticsEvent > -1
      ? entityTypeOptions[enumIndexentityTypeAnalyticsEvent]
      : undefined;

  return data;
};

ArticleMetrics.prototype.getData = function () {
  const data = this.dataValues;

  for (const key of Object.keys(data)) {
    if (key.startsWith("json_")) {
      data[key] = JSON.parse(data[key]);
      const newKey = key.slice(5);
      data[newKey] = data[key];
      delete data[key];
    }
  }

  // set enum Index and enum value
  const metricTypeOptions = [
    "views",
    "likes",
    "comments",
    "bookmarks",
    "earnings",
    "payouts",
    "readSeconds",
  ];
  const dataTypemetricTypeArticleMetrics = typeof data.metricType;
  const enumIndexmetricTypeArticleMetrics =
    dataTypemetricTypeArticleMetrics === "string"
      ? metricTypeOptions.indexOf(data.metricType)
      : data.metricType;
  data.metricType_idx = enumIndexmetricTypeArticleMetrics;
  data.metricType =
    enumIndexmetricTypeArticleMetrics > -1
      ? metricTypeOptions[enumIndexmetricTypeArticleMetrics]
      : undefined;

  return data;
};

AuthorMetrics.prototype.getData = function () {
  const data = this.dataValues;

  for (const key of Object.keys(data)) {
    if (key.startsWith("json_")) {
      data[key] = JSON.parse(data[key]);
      const newKey = key.slice(5);
      data[newKey] = data[key];
      delete data[key];
    }
  }

  // set enum Index and enum value
  const metricTypeOptions = [
    "articlesPublished",
    "articleViews",
    "followers",
    "earnings",
    "payouts",
  ];
  const dataTypemetricTypeAuthorMetrics = typeof data.metricType;
  const enumIndexmetricTypeAuthorMetrics =
    dataTypemetricTypeAuthorMetrics === "string"
      ? metricTypeOptions.indexOf(data.metricType)
      : data.metricType;
  data.metricType_idx = enumIndexmetricTypeAuthorMetrics;
  data.metricType =
    enumIndexmetricTypeAuthorMetrics > -1
      ? metricTypeOptions[enumIndexmetricTypeAuthorMetrics]
      : undefined;

  return data;
};

DomainMetrics.prototype.getData = function () {
  const data = this.dataValues;

  for (const key of Object.keys(data)) {
    if (key.startsWith("json_")) {
      data[key] = JSON.parse(data[key]);
      const newKey = key.slice(5);
      data[newKey] = data[key];
      delete data[key];
    }
  }

  // set enum Index and enum value
  const metricTypeOptions = [
    "articles",
    "members",
    "earnings",
    "payouts",
    "engagement",
  ];
  const dataTypemetricTypeDomainMetrics = typeof data.metricType;
  const enumIndexmetricTypeDomainMetrics =
    dataTypemetricTypeDomainMetrics === "string"
      ? metricTypeOptions.indexOf(data.metricType)
      : data.metricType;
  data.metricType_idx = enumIndexmetricTypeDomainMetrics;
  data.metricType =
    enumIndexmetricTypeDomainMetrics > -1
      ? metricTypeOptions[enumIndexmetricTypeDomainMetrics]
      : undefined;

  return data;
};

PlatformMetrics.prototype.getData = function () {
  const data = this.dataValues;

  for (const key of Object.keys(data)) {
    if (key.startsWith("json_")) {
      data[key] = JSON.parse(data[key]);
      const newKey = key.slice(5);
      data[newKey] = data[key];
      delete data[key];
    }
  }

  // set enum Index and enum value
  const metricTypeOptions = [
    "usersRegistered",
    "articlesPublished",
    "platformEarnings",
    "payouts",
    "activeUsers",
    "engagement",
    "health",
    "retention",
    "complianceEvents",
  ];
  const dataTypemetricTypePlatformMetrics = typeof data.metricType;
  const enumIndexmetricTypePlatformMetrics =
    dataTypemetricTypePlatformMetrics === "string"
      ? metricTypeOptions.indexOf(data.metricType)
      : data.metricType;
  data.metricType_idx = enumIndexmetricTypePlatformMetrics;
  data.metricType =
    enumIndexmetricTypePlatformMetrics > -1
      ? metricTypeOptions[enumIndexmetricTypePlatformMetrics]
      : undefined;

  return data;
};

module.exports = {
  AnalyticsEvent,
  ArticleMetrics,
  AuthorMetrics,
  DomainMetrics,
  PlatformMetrics,
  updateElasticIndexMappings,
};
