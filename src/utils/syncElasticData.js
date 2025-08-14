const {
  getAnalyticsEventById,
  getIdListOfAnalyticsEventByField,
} = require("dbLayer");
const {
  getArticleMetricsById,
  getIdListOfArticleMetricsByField,
} = require("dbLayer");
const {
  getAuthorMetricsById,
  getIdListOfAuthorMetricsByField,
} = require("dbLayer");
const {
  getDomainMetricsById,
  getIdListOfDomainMetricsByField,
} = require("dbLayer");
const {
  getPlatformMetricsById,
  getIdListOfPlatformMetricsByField,
} = require("dbLayer");
const path = require("path");
const fs = require("fs");
const { ElasticIndexer } = require("serviceCommon");

const indexAnalyticsEventData = async () => {
  const analyticsEventIndexer = new ElasticIndexer("analyticsEvent", {
    isSilent: true,
  });
  console.log("Starting to update indexes for AnalyticsEvent");

  const idList =
    (await getIdListOfAnalyticsEventByField("isActive", true)) ?? [];
  const chunkSize = 500;
  let total = 0;
  for (let i = 0; i < idList.length; i += chunkSize) {
    const chunk = idList.slice(i, i + chunkSize);
    const dataList = await getAnalyticsEventById(chunk);
    if (dataList.length) {
      await analyticsEventIndexer.indexBulkData(dataList);
      await analyticsEventIndexer.deleteRedisCache();
    }
    total += dataList.length;
  }

  return total;
};

const indexArticleMetricsData = async () => {
  const articleMetricsIndexer = new ElasticIndexer("articleMetrics", {
    isSilent: true,
  });
  console.log("Starting to update indexes for ArticleMetrics");

  const idList =
    (await getIdListOfArticleMetricsByField("isActive", true)) ?? [];
  const chunkSize = 500;
  let total = 0;
  for (let i = 0; i < idList.length; i += chunkSize) {
    const chunk = idList.slice(i, i + chunkSize);
    const dataList = await getArticleMetricsById(chunk);
    if (dataList.length) {
      await articleMetricsIndexer.indexBulkData(dataList);
      await articleMetricsIndexer.deleteRedisCache();
    }
    total += dataList.length;
  }

  return total;
};

const indexAuthorMetricsData = async () => {
  const authorMetricsIndexer = new ElasticIndexer("authorMetrics", {
    isSilent: true,
  });
  console.log("Starting to update indexes for AuthorMetrics");

  const idList =
    (await getIdListOfAuthorMetricsByField("isActive", true)) ?? [];
  const chunkSize = 500;
  let total = 0;
  for (let i = 0; i < idList.length; i += chunkSize) {
    const chunk = idList.slice(i, i + chunkSize);
    const dataList = await getAuthorMetricsById(chunk);
    if (dataList.length) {
      await authorMetricsIndexer.indexBulkData(dataList);
      await authorMetricsIndexer.deleteRedisCache();
    }
    total += dataList.length;
  }

  return total;
};

const indexDomainMetricsData = async () => {
  const domainMetricsIndexer = new ElasticIndexer("domainMetrics", {
    isSilent: true,
  });
  console.log("Starting to update indexes for DomainMetrics");

  const idList =
    (await getIdListOfDomainMetricsByField("isActive", true)) ?? [];
  const chunkSize = 500;
  let total = 0;
  for (let i = 0; i < idList.length; i += chunkSize) {
    const chunk = idList.slice(i, i + chunkSize);
    const dataList = await getDomainMetricsById(chunk);
    if (dataList.length) {
      await domainMetricsIndexer.indexBulkData(dataList);
      await domainMetricsIndexer.deleteRedisCache();
    }
    total += dataList.length;
  }

  return total;
};

const indexPlatformMetricsData = async () => {
  const platformMetricsIndexer = new ElasticIndexer("platformMetrics", {
    isSilent: true,
  });
  console.log("Starting to update indexes for PlatformMetrics");

  const idList =
    (await getIdListOfPlatformMetricsByField("isActive", true)) ?? [];
  const chunkSize = 500;
  let total = 0;
  for (let i = 0; i < idList.length; i += chunkSize) {
    const chunk = idList.slice(i, i + chunkSize);
    const dataList = await getPlatformMetricsById(chunk);
    if (dataList.length) {
      await platformMetricsIndexer.indexBulkData(dataList);
      await platformMetricsIndexer.deleteRedisCache();
    }
    total += dataList.length;
  }

  return total;
};

const syncElasticIndexData = async () => {
  const startTime = new Date();
  console.log("syncElasticIndexData started", startTime);

  try {
    const dataCount = await indexAnalyticsEventData();
    console.log(
      "AnalyticsEvent agregated data is indexed, total analyticsEvents:",
      dataCount,
    );
  } catch (err) {
    console.log(
      "Elastic Index Error When Syncing AnalyticsEvent data",
      err.toString(),
    );
  }

  try {
    const dataCount = await indexArticleMetricsData();
    console.log(
      "ArticleMetrics agregated data is indexed, total articleMetricses:",
      dataCount,
    );
  } catch (err) {
    console.log(
      "Elastic Index Error When Syncing ArticleMetrics data",
      err.toString(),
    );
  }

  try {
    const dataCount = await indexAuthorMetricsData();
    console.log(
      "AuthorMetrics agregated data is indexed, total authorMetricses:",
      dataCount,
    );
  } catch (err) {
    console.log(
      "Elastic Index Error When Syncing AuthorMetrics data",
      err.toString(),
    );
  }

  try {
    const dataCount = await indexDomainMetricsData();
    console.log(
      "DomainMetrics agregated data is indexed, total domainMetricses:",
      dataCount,
    );
  } catch (err) {
    console.log(
      "Elastic Index Error When Syncing DomainMetrics data",
      err.toString(),
    );
  }

  try {
    const dataCount = await indexPlatformMetricsData();
    console.log(
      "PlatformMetrics agregated data is indexed, total platformMetricses:",
      dataCount,
    );
  } catch (err) {
    console.log(
      "Elastic Index Error When Syncing PlatformMetrics data",
      err.toString(),
    );
  }

  const elapsedTime = new Date() - startTime;
  console.log("initElasticIndexData ended -> elapsedTime:", elapsedTime);
};

module.exports = syncElasticIndexData;
