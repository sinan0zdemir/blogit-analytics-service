const { inject } = require("mindbricks-api-face");

module.exports = (app) => {
  const authUrl = (process.env.SERVICE_URL ?? "mindbricks.com").replace(
    process.env.SERVICE_SHORT_NAME,
    "auth",
  );

  const config = {
    name: "blogit - analytics",
    brand: {
      name: "blogit",
      image: "https://mindbricks.com/favicon.ico",
      moduleName: "analytics",
      version: process.env.SERVICE_VERSION || "1.0.0",
    },
    auth: {
      url: authUrl,
      loginPath: "/login",
      logoutPath: "/logout",
      currentUserPath: "/currentuser",
      authStrategy: "external",
      initialAuth: true,
    },
    dataObjects: [
      {
        name: "AnalyticsEvent",
        description:
          "Raw analytics event log ingested from platform event streams (view, like, purchase, engagement, moderation, etc). Enables replayable, auditable analytics and metrics rollup.",
        reference: {
          tableName: "analyticsEvent",
          properties: [
            {
              name: "eventType",
              type: "Enum",
            },

            {
              name: "entityType",
              type: "Enum",
            },

            {
              name: "entityId",
              type: "ID",
            },

            {
              name: "userId",
              type: "ID",
            },

            {
              name: "eventTimestamp",
              type: "Date",
            },

            {
              name: "details",
              type: "Object",
            },
          ],
        },
        endpoints: [
          {
            isAuth: true,
            method: "GET",
            url: "/analyticsevents/{analyticsEventId}",
            title: "getAnalyticsEvent",
            query: [],

            parameters: [
              {
                key: "analyticsEventId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: false,
            method: "POST",
            url: "/analyticsevents",
            title: "createAnalyticsEvent",
            query: [],

            body: {
              type: "json",
              content: {
                eventType: "Enum",
                entityType: "Enum",
                entityId: "ID",
                userId: "ID",
                eventTimestamp: "Date",
                details: "Object",
              },
            },

            parameters: [],
            headers: [],
          },

          {
            isAuth: true,
            method: "PATCH",
            url: "/analyticsevents/{analyticsEventId}",
            title: "updateAnalyticsEvent",
            query: [],

            body: {
              type: "json",
              content: {},
            },

            parameters: [
              {
                key: "analyticsEventId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "DELETE",
            url: "/analyticsevents/{analyticsEventId}",
            title: "deleteAnalyticsEvent",
            query: [],

            body: {
              type: "json",
              content: {},
            },

            parameters: [
              {
                key: "analyticsEventId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "GET",
            url: "/analyticsevents",
            title: "listAnalyticsEvents",
            query: [],

            parameters: [],
            headers: [],
          },
        ],
      },

      {
        name: "ArticleMetrics",
        description:
          "Aggregated, time-bucketed metric/log table for per-article analytics (e.g., daily views, likes, comments, earnings, revenue, etc).",
        reference: {
          tableName: "articleMetrics",
          properties: [
            {
              name: "articleId",
              type: "ID",
            },

            {
              name: "metricType",
              type: "Enum",
            },

            {
              name: "periodStart",
              type: "Date",
            },

            {
              name: "value",
              type: "Double",
            },
          ],
        },
        endpoints: [
          {
            isAuth: true,
            method: "GET",
            url: "/articlemetricses/{articleMetricsId}",
            title: "getArticleMetrics",
            query: [],

            parameters: [
              {
                key: "articleMetricsId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: false,
            method: "POST",
            url: "/articlemetricses",
            title: "createArticleMetrics",
            query: [],

            body: {
              type: "json",
              content: {
                articleId: "ID",
                metricType: "Enum",
                periodStart: "Date",
                value: "Double",
              },
            },

            parameters: [],
            headers: [],
          },

          {
            isAuth: true,
            method: "PATCH",
            url: "/articlemetricses/{articleMetricsId}",
            title: "updateArticleMetrics",
            query: [],

            body: {
              type: "json",
              content: {
                value: "Double",
              },
            },

            parameters: [
              {
                key: "articleMetricsId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "DELETE",
            url: "/articlemetricses/{articleMetricsId}",
            title: "deleteArticleMetrics",
            query: [],

            body: {
              type: "json",
              content: {},
            },

            parameters: [
              {
                key: "articleMetricsId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "GET",
            url: "/articlemetrics",
            title: "listArticleMetrics",
            query: [],

            parameters: [],
            headers: [],
          },
        ],
      },

      {
        name: "AuthorMetrics",
        description:
          "Aggregated, time-bucketed per-author (user) metrics: articles published, views, followers, earnings, etc.",
        reference: {
          tableName: "authorMetrics",
          properties: [
            {
              name: "authorId",
              type: "ID",
            },

            {
              name: "metricType",
              type: "Enum",
            },

            {
              name: "periodStart",
              type: "Date",
            },

            {
              name: "value",
              type: "Double",
            },
          ],
        },
        endpoints: [
          {
            isAuth: true,
            method: "GET",
            url: "/authormetricses/{authorMetricsId}",
            title: "getAuthorMetrics",
            query: [],

            parameters: [
              {
                key: "authorMetricsId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: false,
            method: "POST",
            url: "/authormetricses",
            title: "createAuthorMetrics",
            query: [],

            body: {
              type: "json",
              content: {
                authorId: "ID",
                metricType: "Enum",
                periodStart: "Date",
                value: "Double",
              },
            },

            parameters: [],
            headers: [],
          },

          {
            isAuth: true,
            method: "PATCH",
            url: "/authormetricses/{authorMetricsId}",
            title: "updateAuthorMetrics",
            query: [],

            body: {
              type: "json",
              content: {
                value: "Double",
              },
            },

            parameters: [
              {
                key: "authorMetricsId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "DELETE",
            url: "/authormetricses/{authorMetricsId}",
            title: "deleteAuthorMetrics",
            query: [],

            body: {
              type: "json",
              content: {},
            },

            parameters: [
              {
                key: "authorMetricsId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "GET",
            url: "/authormetrics",
            title: "listAuthorMetrics",
            query: [],

            parameters: [],
            headers: [],
          },
        ],
      },

      {
        name: "DomainMetrics",
        description:
          "Aggregated, time-bucketed per-domain (community) analytics: article count, membership, engagement, earnings, etc.",
        reference: {
          tableName: "domainMetrics",
          properties: [
            {
              name: "domainId",
              type: "ID",
            },

            {
              name: "metricType",
              type: "Enum",
            },

            {
              name: "periodStart",
              type: "Date",
            },

            {
              name: "value",
              type: "Double",
            },
          ],
        },
        endpoints: [
          {
            isAuth: true,
            method: "GET",
            url: "/domainmetricses/{domainMetricsId}",
            title: "getDomainMetrics",
            query: [],

            parameters: [
              {
                key: "domainMetricsId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: false,
            method: "POST",
            url: "/domainmetricses",
            title: "createDomainMetrics",
            query: [],

            body: {
              type: "json",
              content: {
                domainId: "ID",
                metricType: "Enum",
                periodStart: "Date",
                value: "Double",
              },
            },

            parameters: [],
            headers: [],
          },

          {
            isAuth: true,
            method: "PATCH",
            url: "/domainmetricses/{domainMetricsId}",
            title: "updateDomainMetrics",
            query: [],

            body: {
              type: "json",
              content: {
                value: "Double",
              },
            },

            parameters: [
              {
                key: "domainMetricsId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "DELETE",
            url: "/domainmetricses/{domainMetricsId}",
            title: "deleteDomainMetrics",
            query: [],

            body: {
              type: "json",
              content: {},
            },

            parameters: [
              {
                key: "domainMetricsId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "GET",
            url: "/domainmetrics",
            title: "listDomainMetrics",
            query: [],

            parameters: [],
            headers: [],
          },
        ],
      },

      {
        name: "PlatformMetrics",
        description:
          "Aggregated, time-bucketed platform-wide metrics for the entire publishing ecosystem: user registrations, earnings, payouts, active users, etc.",
        reference: {
          tableName: "platformMetrics",
          properties: [
            {
              name: "metricType",
              type: "Enum",
            },

            {
              name: "periodStart",
              type: "Date",
            },

            {
              name: "value",
              type: "Double",
            },
          ],
        },
        endpoints: [
          {
            isAuth: true,
            method: "GET",
            url: "/platformmetricses/{platformMetricsId}",
            title: "getPlatformMetrics",
            query: [],

            parameters: [
              {
                key: "platformMetricsId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: false,
            method: "POST",
            url: "/platformmetricses",
            title: "createPlatformMetrics",
            query: [],

            body: {
              type: "json",
              content: {
                metricType: "Enum",
                periodStart: "Date",
                value: "Double",
              },
            },

            parameters: [],
            headers: [],
          },

          {
            isAuth: true,
            method: "PATCH",
            url: "/platformmetricses/{platformMetricsId}",
            title: "updatePlatformMetrics",
            query: [],

            body: {
              type: "json",
              content: {
                value: "Double",
              },
            },

            parameters: [
              {
                key: "platformMetricsId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "DELETE",
            url: "/platformmetricses/{platformMetricsId}",
            title: "deletePlatformMetrics",
            query: [],

            body: {
              type: "json",
              content: {},
            },

            parameters: [
              {
                key: "platformMetricsId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "GET",
            url: "/platformmetrics",
            title: "listPlatformMetrics",
            query: [],

            parameters: [],
            headers: [],
          },
        ],
      },
    ],
  };

  inject(app, config);
};
