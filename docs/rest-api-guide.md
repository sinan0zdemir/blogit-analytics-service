# REST API GUIDE

## blogit-analytics-service

Collects, processes, and exposes unified analytics data for articles, authors, domains, and the overall publishing platform. Supports dashboards, queries, and events for usage, engagement, earnings, compliance, and admin oversight.

## Architectural Design Credit and Contact Information

The architectural design of this microservice is credited to .
For inquiries, feedback, or further information regarding the architecture, please direct your communication to:

Email:

We encourage open communication and welcome any questions or discussions related to the architectural aspects of this microservice.

## Documentation Scope

Welcome to the official documentation for the Analytics Service's REST API. This document is designed to provide a comprehensive guide to interfacing with our Analytics Service exclusively through RESTful API endpoints.

**Intended Audience**

This documentation is intended for developers and integrators who are looking to interact with the Analytics Service via HTTP requests for purposes such as creating, updating, deleting and querying Analytics objects.

**Overview**

Within these pages, you will find detailed information on how to effectively utilize the REST API, including authentication methods, request and response formats, endpoint descriptions, and examples of common use cases.

Beyond REST
It's important to note that the Analytics Service also supports alternative methods of interaction, such as gRPC and messaging via a Message Broker. These communication methods are beyond the scope of this document. For information regarding these protocols, please refer to their respective documentation.

## Authentication And Authorization

To ensure secure access to the Analytics service's protected endpoints, a project-wide access token is required. This token serves as the primary method for authenticating requests to our service. However, it's important to note that access control varies across different routes:

**Protected Routes**:
Certain routes require specific authorization levels. Access to these routes is contingent upon the possession of a valid access token that meets the route-specific authorization criteria. Unauthorized requests to these routes will be rejected.

**Public Routes**:
The service also includes routes that are accessible without authentication. These public endpoints are designed for open access and do not require an access token.

### Token Locations

When including your access token in a request, ensure it is placed in one of the following specified locations. The service will sequentially search these locations for the token, utilizing the first one it encounters.

| Location             | Token Name / Param Name |
| -------------------- | ----------------------- |
| Query                | access_token            |
| Authorization Header | Bearer                  |
| Header               | blogit-access-token     |
| Cookie               | blogit-access-token     |

Please ensure the token is correctly placed in one of these locations, using the appropriate label as indicated. The service prioritizes these locations in the order listed, processing the first token it successfully identifies.

## Api Definitions

This section outlines the API endpoints available within the Analytics service. Each endpoint can receive parameters through various methods, meticulously described in the following definitions. It's important to understand the flexibility in how parameters can be included in requests to effectively interact with the Analytics service.

This service is configured to listen for HTTP requests on port `3004`,
serving both the main API interface and default administrative endpoints.

The following routes are available by default:

- **API Test Interface (API Face):** `/`
- **Swagger Documentation:** `/swagger`
- **Postman Collection Download:** `/getPostmanCollection`
- **Health Checks:** `/health` and `/admin/health`
- **Current Session Info:** `/currentuser`
- **Favicon:** `/favicon.ico`

This service is accessible via the following environment-specific URLs:

- **Preview:** `https://analytics-api-blogit.prw.mindbricks.com`
- **Staging:** `https://analytics-api-blogit.staging.mindbricks.com`
- **Production:** `https://analytics-api-blogit.prod.mindbricks.com`

**Parameter Inclusion Methods:**
Parameters can be incorporated into API requests in several ways, each with its designated location. Understanding these methods is crucial for correctly constructing your requests:

**Query Parameters:** Included directly in the URL's query string.

**Path Parameters:** Embedded within the URL's path.

**Body Parameters:** Sent within the JSON body of the request.

**Session Parameters:** Automatically read from the session object. This method is used for parameters that are intrinsic to the user's session, such as userId. When using an API that involves session parameters, you can omit these from your request. The service will automatically bind them to the route, provided that a session is associated with your request.

**Note on Session Parameters:**
Session parameters represent a unique method of parameter inclusion, relying on the context of the user's session. A common example of a session parameter is userId, which the service automatically associates with your request when a session exists. This feature ensures seamless integration of user-specific data without manual input for each request.

By adhering to the specified parameter inclusion methods, you can effectively utilize the Analytics service's API endpoints. For detailed information on each endpoint, including required parameters and their accepted locations, refer to the individual API definitions below.

### Common Parameters

The `Analytics` service's routes support several common parameters designed to modify and enhance the behavior of API requests. These parameters are not individually listed in the API route definitions to avoid repetition. Instead, refer to this section to understand how to leverage these common behaviors across different routes. Note that all common parameters should be included in the query part of the URL.

### Supported Common Parameters:

- **getJoins (BOOLEAN)**: Controls whether to retrieve associated objects along with the main object. By default, `getJoins` is assumed to be `true`. Set it to `false` if you prefer to receive only the main fields of an object, excluding its associations.

- **excludeCQRS (BOOLEAN)**: Applicable only when `getJoins` is `true`. By default, `excludeCQRS` is set to `false`. Enabling this parameter (`true`) omits non-local associations, which are typically more resource-intensive as they require querying external services like ElasticSearch for additional information. Use this to optimize response times and resource usage.

- **requestId (String)**: Identifies a request to enable tracking through the service's log chain. A random hex string of 32 characters is assigned by default. If you wish to use a custom `requestId`, simply include it in your query parameters.

- **caching (BOOLEAN)**: Determines the use of caching for query routes. By default, caching is enabled (`true`). To ensure the freshest data directly from the database, set this parameter to `false`, bypassing the cache.

- **cacheTTL (Integer)**: Specifies the Time-To-Live (TTL) for query caching, in seconds. This is particularly useful for adjusting the default caching duration (5 minutes) for `get list` queries. Setting a custom `cacheTTL` allows you to fine-tune the cache lifespan to meet your needs.

- **pageNumber (Integer)**: For paginated `get list` routes, this parameter selects which page of results to retrieve. The default is `1`, indicating the first page. To disable pagination and retrieve all results, set `pageNumber` to `0`.

- **pageRowCount (Integer)**: In conjunction with paginated routes, this parameter defines the number of records per page. The default value is `25`. Adjusting `pageRowCount` allows you to control the volume of data returned in a single request.

By utilizing these common parameters, you can tailor the behavior of API requests to suit your specific requirements, ensuring optimal performance and usability of the `Analytics` service.

### Error Response

If a request encounters an issue, whether due to a logical fault or a technical problem, the service responds with a standardized JSON error structure. The HTTP status code within this response indicates the nature of the error, utilizing commonly recognized codes for clarity:

- **400 Bad Request**: The request was improperly formatted or contained invalid parameters, preventing the server from processing it.
- **401 Unauthorized**: The request lacked valid authentication credentials or the credentials provided do not grant access to the requested resource.
- **404 Not Found**: The requested resource was not found on the server.
- **500 Internal Server Error**: The server encountered an unexpected condition that prevented it from fulfilling the request.

Each error response is structured to provide meaningful insight into the problem, assisting in diagnosing and resolving issues efficiently.

```js
{
  "result": "ERR",
  "status": 400,
  "message": "errMsg_organizationIdisNotAValidID",
  "errCode": 400,
  "date": "2024-03-19T12:13:54.124Z",
  "detail": "String"
}
```

### Object Structure of a Successfull Response

When the `Analytics` service processes requests successfully, it wraps the requested resource(s) within a JSON envelope. This envelope not only contains the data but also includes essential metadata, such as configuration details and pagination information, to enrich the response and provide context to the client.

**Key Characteristics of the Response Envelope:**

- **Data Presentation**: Depending on the nature of the request, the service returns either a single data object or an array of objects encapsulated within the JSON envelope.
  - **Creation and Update Routes**: These routes return the unmodified (pure) form of the data object(s), without any associations to other data objects.
  - **Delete Routes**: Even though the data is removed from the database, the last known state of the data object(s) is returned in its pure form.
  - **Get Requests**: A single data object is returned in JSON format.
  - **Get List Requests**: An array of data objects is provided, reflecting a collection of resources.

- **Data Structure and Joins**: The complexity of the data structure in the response can vary based on the route's architectural design and the join options specified in the request. The architecture might inherently limit join operations, or they might be dynamically controlled through query parameters.
  - **Pure Data Forms**: In some cases, the response mirrors the exact structure found in the primary data table, without extensions.
  - **Extended Data Forms**: Alternatively, responses might include data extended through joins with tables within the same service or aggregated from external sources, such as ElasticSearch indices related to other services.
  - **Join Varieties**: The extensions might involve one-to-one joins, resulting in single object associations, or one-to-many joins, leading to an array of objects. In certain instances, the data might even feature nested inclusions from other data objects.

**Design Considerations**: The structure of a route's response data is meticulously crafted during the service's architectural planning. This design ensures that responses adequately reflect the intended data relationships and service logic, providing clients with rich and meaningful information.

**Brief Data**: Certain routes return a condensed version of the object data, intentionally selecting only specific fields deemed useful for that request. In such instances, the route documentation will detail the properties included in the response, guiding developers on what to expect.

### API Response Structure

The API utilizes a standardized JSON envelope to encapsulate responses. This envelope is designed to consistently deliver both the requested data and essential metadata, ensuring that clients can efficiently interpret and utilize the response.

**HTTP Status Codes:**

- **200 OK**: This status code is returned for successful GET, GETLIST, UPDATE, or DELETE operations, indicating that the request has been processed successfully.
- **201 Created**: This status code is specific to CREATE operations, signifying that the requested resource has been successfully created.

**Success Response Format:**

For successful operations, the response includes a `"status": "OK"` property, signaling the successful execution of the request. The structure of a successful response is outlined below:

```json
{
  "status":"OK",
  "statusCode": 200,
  "elapsedMs":126,
  "ssoTime":120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName":"products",
  "method":"GET",
  "action":"getList",
  "appVersion":"Version",
  "rowCount":3
  "products":[{},{},{}],
  "paging": {
    "pageNumber":1,
    "pageRowCount":25,
    "totalRowCount":3,
    "pageCount":1
  },
  "filters": [],
  "uiPermissions": []
}
```

- **`products`**: In this example, this key contains the actual response content, which may be a single object or an array of objects depending on the operation performed.

**Handling Errors:**

For details on handling error scenarios and understanding the structure of error responses, please refer to the "Error Response" section provided earlier in this documentation. It outlines how error conditions are communicated, including the use of HTTP status codes and standardized JSON structures for error messages.

**Route Validation Layers:**

Route Validations may be executed in 4 different layers. The layer is a kind of time definition in the route life cycle. Note that while conditional check times are defined by layers, the fetch actions are defined by access times.

`layer1`: "The first layer of route life cycle which is just after the request parameters are validated and the request is in controller. Any script, validation or data operation in this layer can access the route parameters only. The beforeInstance data is not ready yet."

`layer2`: "The second layer of route life cycle which is just after beforeInstance data is collected before the main operation of the route and the main operation is not started yet. In this layer the collected supplementary data is accessable with the route parameters."

`layer3`: "The third layer of route life cycle which is just after the main operation of the route is completed. In this layer the main operation result is accessable with the beforeInstance data and route parameters. Note that the afterInstance data is not ready yet."

`layer4`: "The last layer of route life cycle which is just after afterInstance supplementary data is collected. In this layer the afterInstance data is accessable with the main operation result, beforeInstance data and route parameters."

## Resources

Analytics service provides the following resources which are stored in its own database as a data object. Note that a resource for an api access is a data object for the service.

### AnalyticsEvent resource

_Resource Definition_ : Raw analytics event log ingested from platform event streams (view, like, purchase, engagement, moderation, etc). Enables replayable, auditable analytics and metrics rollup.
_AnalyticsEvent Resource Properties_
| Name | Type | Required | Default | Definition |
| ---- | ---- | -------- | ------- | ---------- |
| **eventType** | Enum | | | _Type of event (view, like, purchase, payout, comment, moderation, etc)._ |
| **entityType** | Enum | | | _Type of the entity involved in event (article, author, domain, platform, comment, payout, etc)._ |
| **entityId** | ID | | | _ID of the entity referenced (articleId, domainId, userId etc, as per entityType)._ |
| **userId** | ID | | | _ID of user who performed the event/action._ |
| **eventTimestamp** | Date | | | _UTC timestamp for when the event occurred (may differ from createdAt, which is ingest time)._ |
| **details** | Object | | | _Flexible JSON object/log with event-specific details (e.g., {&#34;amount&#34;: 10, &#34;articleTitle&#34;: &#34;...&#34;, &#34;platformModule&#34;: &#34;monetization&#34;})._ |

#### Enum Properties

Enum properties are represented as Small Integer values (0-255) in the database. The values are mapped to their corresponding names in the application layer.

##### eventType Enum Property

_Enum Options_
| Name | Value | Index |
| ---- | ----- | ----- |
| **view** | `"view""` | 0 |
| **like** | `"like""` | 1 |
| **purchase** | `"purchase""` | 2 |
| **payout** | `"payout""` | 3 |
| **comment** | `"comment""` | 4 |
| **bookmark** | `"bookmark""` | 5 |
| **follow** | `"follow""` | 6 |
| **refund** | `"refund""` | 7 |
| **earn** | `"earn""` | 8 |
| **moderation** | `"moderation""` | 9 |
| **login** | `"login""` | 10 |
| **register** | `"register""` | 11 |
| **stripeEvent** | `"stripeEvent""` | 12 |
| **other** | `"other""` | 13 |

##### entityType Enum Property

_Enum Options_
| Name | Value | Index |
| ---- | ----- | ----- |
| **article** | `"article""` | 0 |
| **author** | `"author""` | 1 |
| **domain** | `"domain""` | 2 |
| **platform** | `"platform""` | 3 |
| **user** | `"user""` | 4 |
| **comment** | `"comment""` | 5 |
| **payout** | `"payout""` | 6 |
| **order** | `"order""` | 7 |
| **earning** | `"earning""` | 8 |
| **moderation** | `"moderation""` | 9 |
| **other** | `"other""` | 10 |

### ArticleMetrics resource

_Resource Definition_ : Aggregated, time-bucketed metric/log table for per-article analytics (e.g., daily views, likes, comments, earnings, revenue, etc).
_ArticleMetrics Resource Properties_
| Name | Type | Required | Default | Definition |
| ---- | ---- | -------- | ------- | ---------- |
| **articleId** | ID | | | _ID of the article._ |
| **metricType** | Enum | | | _Metric type: view, like, comment, revenue, earning, payout, bookmark, readTime, etc._ |
| **periodStart** | Date | | | _Start timestamp of aggregation interval (e.g. day/hour/month) in UTC._ |
| **value** | Double | | | _Value of the metric (count or sum of values in period)._ |

#### Enum Properties

Enum properties are represented as Small Integer values (0-255) in the database. The values are mapped to their corresponding names in the application layer.

##### metricType Enum Property

_Enum Options_
| Name | Value | Index |
| ---- | ----- | ----- |
| **views** | `"views""` | 0 |
| **likes** | `"likes""` | 1 |
| **comments** | `"comments""` | 2 |
| **bookmarks** | `"bookmarks""` | 3 |
| **earnings** | `"earnings""` | 4 |
| **payouts** | `"payouts""` | 5 |
| **readSeconds** | `"readSeconds""` | 6 |

### AuthorMetrics resource

_Resource Definition_ : Aggregated, time-bucketed per-author (user) metrics: articles published, views, followers, earnings, etc.
_AuthorMetrics Resource Properties_
| Name | Type | Required | Default | Definition |
| ---- | ---- | -------- | ------- | ---------- |
| **authorId** | ID | | | _ID of the author/user._ |
| **metricType** | Enum | | | _Metric type: articlesPublished, articleViews, followers, earnings, payouts, etc._ |
| **periodStart** | Date | | | _Start timestamp of aggregation interval in UTC._ |
| **value** | Double | | | _Value of the metric (count/sum in period)._ |

#### Enum Properties

Enum properties are represented as Small Integer values (0-255) in the database. The values are mapped to their corresponding names in the application layer.

##### metricType Enum Property

_Enum Options_
| Name | Value | Index |
| ---- | ----- | ----- |
| **articlesPublished** | `"articlesPublished""` | 0 |
| **articleViews** | `"articleViews""` | 1 |
| **followers** | `"followers""` | 2 |
| **earnings** | `"earnings""` | 3 |
| **payouts** | `"payouts""` | 4 |

### DomainMetrics resource

_Resource Definition_ : Aggregated, time-bucketed per-domain (community) analytics: article count, membership, engagement, earnings, etc.
_DomainMetrics Resource Properties_
| Name | Type | Required | Default | Definition |
| ---- | ---- | -------- | ------- | ---------- |
| **domainId** | ID | | | _ID of the domain (community)._ |
| **metricType** | Enum | | | _Metric type: articles, members, earnings, payouts, engagement._ |
| **periodStart** | Date | | | _Aggregation window (day/hour/etc) UTC timestamp._ |
| **value** | Double | | | _Value of the metric (count or sum in period)._ |

#### Enum Properties

Enum properties are represented as Small Integer values (0-255) in the database. The values are mapped to their corresponding names in the application layer.

##### metricType Enum Property

_Enum Options_
| Name | Value | Index |
| ---- | ----- | ----- |
| **articles** | `"articles""` | 0 |
| **members** | `"members""` | 1 |
| **earnings** | `"earnings""` | 2 |
| **payouts** | `"payouts""` | 3 |
| **engagement** | `"engagement""` | 4 |

### PlatformMetrics resource

_Resource Definition_ : Aggregated, time-bucketed platform-wide metrics for the entire publishing ecosystem: user registrations, earnings, payouts, active users, etc.
_PlatformMetrics Resource Properties_
| Name | Type | Required | Default | Definition |
| ---- | ---- | -------- | ------- | ---------- |
| **metricType** | Enum | | | _Metric type: usersRegistered, articlesPublished, platformEarnings, payouts, engagement, health, retention._ |
| **periodStart** | Date | | | _Aggregation window (day/hour/etc) UTC timestamp._ |
| **value** | Double | | | _Value of the metric in this period._ |

#### Enum Properties

Enum properties are represented as Small Integer values (0-255) in the database. The values are mapped to their corresponding names in the application layer.

##### metricType Enum Property

_Enum Options_
| Name | Value | Index |
| ---- | ----- | ----- |
| **usersRegistered** | `"usersRegistered""` | 0 |
| **articlesPublished** | `"articlesPublished""` | 1 |
| **platformEarnings** | `"platformEarnings""` | 2 |
| **payouts** | `"payouts""` | 3 |
| **activeUsers** | `"activeUsers""` | 4 |
| **engagement** | `"engagement""` | 5 |
| **health** | `"health""` | 6 |
| **retention** | `"retention""` | 7 |
| **complianceEvents** | `"complianceEvents""` | 8 |

## Crud Routes

### Route: getAnalyticsEvent

_Route Definition_ : Get a specific analytics event by id.

_Route Type_ : get

_Default access route_ : _GET_ `/analyticsevents/:analyticsEventId`

#### Parameters

The getAnalyticsEvent api has got 1 parameter

| Parameter        | Type | Required | Population                       |
| ---------------- | ---- | -------- | -------------------------------- |
| analyticsEventId | ID   | true     | request.params?.analyticsEventId |

To access the api you can use the **REST** controller with the path **GET /analyticsevents/:analyticsEventId**

```js
axios({
  method: "GET",
  url: `/analyticsevents/${analyticsEventId}`,
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`analyticsEvent`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "analyticsEvent",
  "action": "get",
  "appVersion": "Version",
  "rowCount": 1,
  "analyticsEvent": { "id": "ID", "isActive": true }
}
```

### Route: createAnalyticsEvent

_Route Definition_ : Ingest a new analytics event (raw event log). Used by pipeline/event consumers.

_Route Type_ : create

_Default access route_ : _POST_ `/analyticsevents`

#### Parameters

The createAnalyticsEvent api has got 6 parameters

| Parameter      | Type   | Required | Population                   |
| -------------- | ------ | -------- | ---------------------------- |
| eventType      | Enum   | true     | request.body?.eventType      |
| entityType     | Enum   | false    | request.body?.entityType     |
| entityId       | ID     | false    | request.body?.entityId       |
| userId         | ID     | false    | request.body?.userId         |
| eventTimestamp | Date   | true     | request.body?.eventTimestamp |
| details        | Object | false    | request.body?.details        |

To access the api you can use the **REST** controller with the path **POST /analyticsevents**

```js
axios({
  method: "POST",
  url: "/analyticsevents",
  data: {
    eventType: "Enum",
    entityType: "Enum",
    entityId: "ID",
    userId: "ID",
    eventTimestamp: "Date",
    details: "Object",
  },
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`analyticsEvent`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "analyticsEvent",
  "action": "create",
  "appVersion": "Version",
  "rowCount": 1,
  "analyticsEvent": { "id": "ID", "isActive": true }
}
```

### Route: updateAnalyticsEvent

_Route Definition_ : Update an analytics event (rare; used for correction/fixes).

_Route Type_ : update

_Default access route_ : _PATCH_ `/analyticsevents/:analyticsEventId`

#### Parameters

The updateAnalyticsEvent api has got 1 parameter

| Parameter        | Type | Required | Population                       |
| ---------------- | ---- | -------- | -------------------------------- |
| analyticsEventId | ID   | true     | request.params?.analyticsEventId |

To access the api you can use the **REST** controller with the path **PATCH /analyticsevents/:analyticsEventId**

```js
axios({
  method: "PATCH",
  url: `/analyticsevents/${analyticsEventId}`,
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`analyticsEvent`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "analyticsEvent",
  "action": "update",
  "appVersion": "Version",
  "rowCount": 1,
  "analyticsEvent": { "id": "ID", "isActive": true }
}
```

### Route: deleteAnalyticsEvent

_Route Definition_ : Delete an analytics event log entry.

_Route Type_ : delete

_Default access route_ : _DELETE_ `/analyticsevents/:analyticsEventId`

#### Parameters

The deleteAnalyticsEvent api has got 1 parameter

| Parameter        | Type | Required | Population                       |
| ---------------- | ---- | -------- | -------------------------------- |
| analyticsEventId | ID   | true     | request.params?.analyticsEventId |

To access the api you can use the **REST** controller with the path **DELETE /analyticsevents/:analyticsEventId**

```js
axios({
  method: "DELETE",
  url: `/analyticsevents/${analyticsEventId}`,
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`analyticsEvent`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "analyticsEvent",
  "action": "delete",
  "appVersion": "Version",
  "rowCount": 1,
  "analyticsEvent": { "id": "ID", "isActive": false }
}
```

### Route: listAnalyticsEvents

_Route Definition_ : List/search analytics events with filtering for event type, entity, user, and time window.

_Route Type_ : getList

_Default access route_ : _GET_ `/analyticsevents`

The listAnalyticsEvents api has got no parameters.

To access the api you can use the **REST** controller with the path **GET /analyticsevents**

```js
axios({
  method: "GET",
  url: "/analyticsevents",
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`analyticsEvents`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "analyticsEvents",
  "action": "getList",
  "appVersion": "Version",
  "rowCount": "\"Number\"",
  "analyticsEvents": [{ "id": "ID", "isActive": true }, {}, {}],
  "paging": {
    "pageNumber": "Number",
    "pageRowCount": "NUmber",
    "totalRowCount": "Number",
    "pageCount": "Number"
  },
  "filters": [],
  "uiPermissions": []
}
```

### Route: getArticleMetrics

_Route Definition_ : Get a specific article metric record by id.

_Route Type_ : get

_Default access route_ : _GET_ `/articlemetricses/:articleMetricsId`

#### Parameters

The getArticleMetrics api has got 1 parameter

| Parameter        | Type | Required | Population                       |
| ---------------- | ---- | -------- | -------------------------------- |
| articleMetricsId | ID   | true     | request.params?.articleMetricsId |

To access the api you can use the **REST** controller with the path **GET /articlemetricses/:articleMetricsId**

```js
axios({
  method: "GET",
  url: `/articlemetricses/${articleMetricsId}`,
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`articleMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "articleMetrics",
  "action": "get",
  "appVersion": "Version",
  "rowCount": 1,
  "articleMetrics": { "id": "ID", "isActive": true }
}
```

### Route: createArticleMetrics

_Route Definition_ : Create (or batch upsert) article metrics aggregation.

_Route Type_ : create

_Default access route_ : _POST_ `/articlemetricses`

#### Parameters

The createArticleMetrics api has got 4 parameters

| Parameter   | Type   | Required | Population                |
| ----------- | ------ | -------- | ------------------------- |
| articleId   | ID     | true     | request.body?.articleId   |
| metricType  | Enum   | true     | request.body?.metricType  |
| periodStart | Date   | true     | request.body?.periodStart |
| value       | Double | true     | request.body?.value       |

To access the api you can use the **REST** controller with the path **POST /articlemetricses**

```js
axios({
  method: "POST",
  url: "/articlemetricses",
  data: {
    articleId: "ID",
    metricType: "Enum",
    periodStart: "Date",
    value: "Double",
  },
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`articleMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "articleMetrics",
  "action": "create",
  "appVersion": "Version",
  "rowCount": 1,
  "articleMetrics": { "id": "ID", "isActive": true }
}
```

### Route: updateArticleMetrics

_Route Definition_ : Update a single article metric aggregation record.

_Route Type_ : update

_Default access route_ : _PATCH_ `/articlemetricses/:articleMetricsId`

#### Parameters

The updateArticleMetrics api has got 2 parameters

| Parameter        | Type   | Required | Population                       |
| ---------------- | ------ | -------- | -------------------------------- |
| articleMetricsId | ID     | true     | request.params?.articleMetricsId |
| value            | Double | false    | request.body?.value              |

To access the api you can use the **REST** controller with the path **PATCH /articlemetricses/:articleMetricsId**

```js
axios({
  method: "PATCH",
  url: `/articlemetricses/${articleMetricsId}`,
  data: {
    value: "Double",
  },
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`articleMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "articleMetrics",
  "action": "update",
  "appVersion": "Version",
  "rowCount": 1,
  "articleMetrics": { "id": "ID", "isActive": true }
}
```

### Route: deleteArticleMetrics

_Route Definition_ : Delete an article metrics aggregation record.

_Route Type_ : delete

_Default access route_ : _DELETE_ `/articlemetricses/:articleMetricsId`

#### Parameters

The deleteArticleMetrics api has got 1 parameter

| Parameter        | Type | Required | Population                       |
| ---------------- | ---- | -------- | -------------------------------- |
| articleMetricsId | ID   | true     | request.params?.articleMetricsId |

To access the api you can use the **REST** controller with the path **DELETE /articlemetricses/:articleMetricsId**

```js
axios({
  method: "DELETE",
  url: `/articlemetricses/${articleMetricsId}`,
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`articleMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "articleMetrics",
  "action": "delete",
  "appVersion": "Version",
  "rowCount": 1,
  "articleMetrics": { "id": "ID", "isActive": false }
}
```

### Route: listArticleMetrics

_Route Definition_ : List/search article metric aggregations by article, metricType, periodStart range.

_Route Type_ : getList

_Default access route_ : _GET_ `/articlemetrics`

The listArticleMetrics api has got no parameters.

To access the api you can use the **REST** controller with the path **GET /articlemetrics**

```js
axios({
  method: "GET",
  url: "/articlemetrics",
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`articleMetricses`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "articleMetricses",
  "action": "getList",
  "appVersion": "Version",
  "rowCount": "\"Number\"",
  "articleMetricses": [{ "id": "ID", "isActive": true }, {}, {}],
  "paging": {
    "pageNumber": "Number",
    "pageRowCount": "NUmber",
    "totalRowCount": "Number",
    "pageCount": "Number"
  },
  "filters": [],
  "uiPermissions": []
}
```

### Route: getAuthorMetrics

_Route Definition_ : Get a specific author metric record by id.

_Route Type_ : get

_Default access route_ : _GET_ `/authormetricses/:authorMetricsId`

#### Parameters

The getAuthorMetrics api has got 1 parameter

| Parameter       | Type | Required | Population                      |
| --------------- | ---- | -------- | ------------------------------- |
| authorMetricsId | ID   | true     | request.params?.authorMetricsId |

To access the api you can use the **REST** controller with the path **GET /authormetricses/:authorMetricsId**

```js
axios({
  method: "GET",
  url: `/authormetricses/${authorMetricsId}`,
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`authorMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "authorMetrics",
  "action": "get",
  "appVersion": "Version",
  "rowCount": 1,
  "authorMetrics": { "id": "ID", "isActive": true }
}
```

### Route: createAuthorMetrics

_Route Definition_ : Create/batch upsert for author metrics aggregation.

_Route Type_ : create

_Default access route_ : _POST_ `/authormetricses`

#### Parameters

The createAuthorMetrics api has got 4 parameters

| Parameter   | Type   | Required | Population                |
| ----------- | ------ | -------- | ------------------------- |
| authorId    | ID     | true     | request.body?.authorId    |
| metricType  | Enum   | true     | request.body?.metricType  |
| periodStart | Date   | true     | request.body?.periodStart |
| value       | Double | true     | request.body?.value       |

To access the api you can use the **REST** controller with the path **POST /authormetricses**

```js
axios({
  method: "POST",
  url: "/authormetricses",
  data: {
    authorId: "ID",
    metricType: "Enum",
    periodStart: "Date",
    value: "Double",
  },
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`authorMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "authorMetrics",
  "action": "create",
  "appVersion": "Version",
  "rowCount": 1,
  "authorMetrics": { "id": "ID", "isActive": true }
}
```

### Route: updateAuthorMetrics

_Route Definition_ : Update a single author metric aggregation record.

_Route Type_ : update

_Default access route_ : _PATCH_ `/authormetricses/:authorMetricsId`

#### Parameters

The updateAuthorMetrics api has got 2 parameters

| Parameter       | Type   | Required | Population                      |
| --------------- | ------ | -------- | ------------------------------- |
| authorMetricsId | ID     | true     | request.params?.authorMetricsId |
| value           | Double | false    | request.body?.value             |

To access the api you can use the **REST** controller with the path **PATCH /authormetricses/:authorMetricsId**

```js
axios({
  method: "PATCH",
  url: `/authormetricses/${authorMetricsId}`,
  data: {
    value: "Double",
  },
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`authorMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "authorMetrics",
  "action": "update",
  "appVersion": "Version",
  "rowCount": 1,
  "authorMetrics": { "id": "ID", "isActive": true }
}
```

### Route: deleteAuthorMetrics

_Route Definition_ : Delete an author metrics aggregation record.

_Route Type_ : delete

_Default access route_ : _DELETE_ `/authormetricses/:authorMetricsId`

#### Parameters

The deleteAuthorMetrics api has got 1 parameter

| Parameter       | Type | Required | Population                      |
| --------------- | ---- | -------- | ------------------------------- |
| authorMetricsId | ID   | true     | request.params?.authorMetricsId |

To access the api you can use the **REST** controller with the path **DELETE /authormetricses/:authorMetricsId**

```js
axios({
  method: "DELETE",
  url: `/authormetricses/${authorMetricsId}`,
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`authorMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "authorMetrics",
  "action": "delete",
  "appVersion": "Version",
  "rowCount": 1,
  "authorMetrics": { "id": "ID", "isActive": false }
}
```

### Route: listAuthorMetrics

_Route Definition_ : List/search author metric aggregations by author, metricType, periodStart range.

_Route Type_ : getList

_Default access route_ : _GET_ `/authormetrics`

The listAuthorMetrics api has got no parameters.

To access the api you can use the **REST** controller with the path **GET /authormetrics**

```js
axios({
  method: "GET",
  url: "/authormetrics",
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`authorMetricses`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "authorMetricses",
  "action": "getList",
  "appVersion": "Version",
  "rowCount": "\"Number\"",
  "authorMetricses": [{ "id": "ID", "isActive": true }, {}, {}],
  "paging": {
    "pageNumber": "Number",
    "pageRowCount": "NUmber",
    "totalRowCount": "Number",
    "pageCount": "Number"
  },
  "filters": [],
  "uiPermissions": []
}
```

### Route: getDomainMetrics

_Route Definition_ : Get a specific domain metric record by id.

_Route Type_ : get

_Default access route_ : _GET_ `/domainmetricses/:domainMetricsId`

#### Parameters

The getDomainMetrics api has got 1 parameter

| Parameter       | Type | Required | Population                      |
| --------------- | ---- | -------- | ------------------------------- |
| domainMetricsId | ID   | true     | request.params?.domainMetricsId |

To access the api you can use the **REST** controller with the path **GET /domainmetricses/:domainMetricsId**

```js
axios({
  method: "GET",
  url: `/domainmetricses/${domainMetricsId}`,
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`domainMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "domainMetrics",
  "action": "get",
  "appVersion": "Version",
  "rowCount": 1,
  "domainMetrics": { "id": "ID", "isActive": true }
}
```

### Route: createDomainMetrics

_Route Definition_ : Create/batch upsert domain metric aggregations.

_Route Type_ : create

_Default access route_ : _POST_ `/domainmetricses`

#### Parameters

The createDomainMetrics api has got 4 parameters

| Parameter   | Type   | Required | Population                |
| ----------- | ------ | -------- | ------------------------- |
| domainId    | ID     | true     | request.body?.domainId    |
| metricType  | Enum   | true     | request.body?.metricType  |
| periodStart | Date   | true     | request.body?.periodStart |
| value       | Double | true     | request.body?.value       |

To access the api you can use the **REST** controller with the path **POST /domainmetricses**

```js
axios({
  method: "POST",
  url: "/domainmetricses",
  data: {
    domainId: "ID",
    metricType: "Enum",
    periodStart: "Date",
    value: "Double",
  },
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`domainMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "domainMetrics",
  "action": "create",
  "appVersion": "Version",
  "rowCount": 1,
  "domainMetrics": { "id": "ID", "isActive": true }
}
```

### Route: updateDomainMetrics

_Route Definition_ : Update single domain metric aggregation record.

_Route Type_ : update

_Default access route_ : _PATCH_ `/domainmetricses/:domainMetricsId`

#### Parameters

The updateDomainMetrics api has got 2 parameters

| Parameter       | Type   | Required | Population                      |
| --------------- | ------ | -------- | ------------------------------- |
| domainMetricsId | ID     | true     | request.params?.domainMetricsId |
| value           | Double | false    | request.body?.value             |

To access the api you can use the **REST** controller with the path **PATCH /domainmetricses/:domainMetricsId**

```js
axios({
  method: "PATCH",
  url: `/domainmetricses/${domainMetricsId}`,
  data: {
    value: "Double",
  },
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`domainMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "domainMetrics",
  "action": "update",
  "appVersion": "Version",
  "rowCount": 1,
  "domainMetrics": { "id": "ID", "isActive": true }
}
```

### Route: deleteDomainMetrics

_Route Definition_ : Delete a domain metrics aggregation record.

_Route Type_ : delete

_Default access route_ : _DELETE_ `/domainmetricses/:domainMetricsId`

#### Parameters

The deleteDomainMetrics api has got 1 parameter

| Parameter       | Type | Required | Population                      |
| --------------- | ---- | -------- | ------------------------------- |
| domainMetricsId | ID   | true     | request.params?.domainMetricsId |

To access the api you can use the **REST** controller with the path **DELETE /domainmetricses/:domainMetricsId**

```js
axios({
  method: "DELETE",
  url: `/domainmetricses/${domainMetricsId}`,
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`domainMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "domainMetrics",
  "action": "delete",
  "appVersion": "Version",
  "rowCount": 1,
  "domainMetrics": { "id": "ID", "isActive": false }
}
```

### Route: listDomainMetrics

_Route Definition_ : List/search domain metric aggregations by domain, metricType, periodStart range.

_Route Type_ : getList

_Default access route_ : _GET_ `/domainmetrics`

The listDomainMetrics api has got no parameters.

To access the api you can use the **REST** controller with the path **GET /domainmetrics**

```js
axios({
  method: "GET",
  url: "/domainmetrics",
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`domainMetricses`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "domainMetricses",
  "action": "getList",
  "appVersion": "Version",
  "rowCount": "\"Number\"",
  "domainMetricses": [{ "id": "ID", "isActive": true }, {}, {}],
  "paging": {
    "pageNumber": "Number",
    "pageRowCount": "NUmber",
    "totalRowCount": "Number",
    "pageCount": "Number"
  },
  "filters": [],
  "uiPermissions": []
}
```

### Route: getPlatformMetrics

_Route Definition_ : Get a specific platform metric record by id.

_Route Type_ : get

_Default access route_ : _GET_ `/platformmetricses/:platformMetricsId`

#### Parameters

The getPlatformMetrics api has got 1 parameter

| Parameter         | Type | Required | Population                        |
| ----------------- | ---- | -------- | --------------------------------- |
| platformMetricsId | ID   | true     | request.params?.platformMetricsId |

To access the api you can use the **REST** controller with the path **GET /platformmetricses/:platformMetricsId**

```js
axios({
  method: "GET",
  url: `/platformmetricses/${platformMetricsId}`,
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`platformMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "platformMetrics",
  "action": "get",
  "appVersion": "Version",
  "rowCount": 1,
  "platformMetrics": { "id": "ID", "isActive": true }
}
```

### Route: createPlatformMetrics

_Route Definition_ : Create/batch upsert platform-wide metric aggregations.

_Route Type_ : create

_Default access route_ : _POST_ `/platformmetricses`

#### Parameters

The createPlatformMetrics api has got 3 parameters

| Parameter   | Type   | Required | Population                |
| ----------- | ------ | -------- | ------------------------- |
| metricType  | Enum   | true     | request.body?.metricType  |
| periodStart | Date   | true     | request.body?.periodStart |
| value       | Double | true     | request.body?.value       |

To access the api you can use the **REST** controller with the path **POST /platformmetricses**

```js
axios({
  method: "POST",
  url: "/platformmetricses",
  data: {
    metricType: "Enum",
    periodStart: "Date",
    value: "Double",
  },
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`platformMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "platformMetrics",
  "action": "create",
  "appVersion": "Version",
  "rowCount": 1,
  "platformMetrics": { "id": "ID", "isActive": true }
}
```

### Route: updatePlatformMetrics

_Route Definition_ : Update single platform metric aggregation record.

_Route Type_ : update

_Default access route_ : _PATCH_ `/platformmetricses/:platformMetricsId`

#### Parameters

The updatePlatformMetrics api has got 2 parameters

| Parameter         | Type   | Required | Population                        |
| ----------------- | ------ | -------- | --------------------------------- |
| platformMetricsId | ID     | true     | request.params?.platformMetricsId |
| value             | Double | false    | request.body?.value               |

To access the api you can use the **REST** controller with the path **PATCH /platformmetricses/:platformMetricsId**

```js
axios({
  method: "PATCH",
  url: `/platformmetricses/${platformMetricsId}`,
  data: {
    value: "Double",
  },
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`platformMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "platformMetrics",
  "action": "update",
  "appVersion": "Version",
  "rowCount": 1,
  "platformMetrics": { "id": "ID", "isActive": true }
}
```

### Route: deletePlatformMetrics

_Route Definition_ : Delete a platform metrics aggregation record.

_Route Type_ : delete

_Default access route_ : _DELETE_ `/platformmetricses/:platformMetricsId`

#### Parameters

The deletePlatformMetrics api has got 1 parameter

| Parameter         | Type | Required | Population                        |
| ----------------- | ---- | -------- | --------------------------------- |
| platformMetricsId | ID   | true     | request.params?.platformMetricsId |

To access the api you can use the **REST** controller with the path **DELETE /platformmetricses/:platformMetricsId**

```js
axios({
  method: "DELETE",
  url: `/platformmetricses/${platformMetricsId}`,
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`platformMetrics`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "platformMetrics",
  "action": "delete",
  "appVersion": "Version",
  "rowCount": 1,
  "platformMetrics": { "id": "ID", "isActive": false }
}
```

### Route: listPlatformMetrics

_Route Definition_ : List/search platform metric aggregations by metric type and periodStart.

_Route Type_ : getList

_Default access route_ : _GET_ `/platformmetrics`

The listPlatformMetrics api has got no parameters.

To access the api you can use the **REST** controller with the path **GET /platformmetrics**

```js
axios({
  method: "GET",
  url: "/platformmetrics",
  data: {},
  params: {},
});
```

The API response is encapsulated within a JSON envelope. Successful operations return an HTTP status code of 200 for get, getlist, update, or delete requests, and 201 for create requests. Each successful response includes a `"status": "OK"` property. For error handling, refer to the "Error Response" section.

Following JSON represents the most comprehensive form of the **`platformMetricses`** object in the respones. However, some properties may be omitted based on the object's internal logic.

```json
{
  "status": "OK",
  "statusCode": "200",
  "elapsedMs": 126,
  "ssoTime": 120,
  "source": "db",
  "cacheKey": "hexCode",
  "userId": "ID",
  "sessionId": "ID",
  "requestId": "ID",
  "dataName": "platformMetricses",
  "action": "getList",
  "appVersion": "Version",
  "rowCount": "\"Number\"",
  "platformMetricses": [{ "id": "ID", "isActive": true }, {}, {}],
  "paging": {
    "pageNumber": "Number",
    "pageRowCount": "NUmber",
    "totalRowCount": "Number",
    "pageCount": "Number"
  },
  "filters": [],
  "uiPermissions": []
}
```

### Authentication Specific Routes

### Common Routes

### Route: currentuser

_Route Definition_: Retrieves the currently authenticated user's session information.

_Route Type_: sessionInfo

_Access Route_: `GET /currentuser`

#### Parameters

This route does **not** require any request parameters.

#### Behavior

- Returns the authenticated session object associated with the current access token.
- If no valid session exists, responds with a 401 Unauthorized.

```js
// Sample GET /currentuser call
axios.get("/currentuser", {
  headers: {
    Authorization: "Bearer your-jwt-token",
  },
});
```

**Success Response**
Returns the session object, including user-related data and token information.

```
{
  "sessionId": "9cf23fa8-07d4-4e7c-80a6-ec6d6ac96bb9",
  "userId": "d92b9d4c-9b1e-4e95-842e-3fb9c8c1df38",
  "email": "user@example.com",
  "fullname": "John Doe",
  "roleId": "user",
  "tenantId": "abc123",
  "accessToken": "jwt-token-string",
  ...
}
```

**Error Response**
**401 Unauthorized:** No active session found.

```
{
  "status": "ERR",
  "message": "No login found"
}
```

**Notes**

- This route is typically used by frontend or mobile applications to fetch the current session state after login.
- The returned session includes key user identity fields, tenant information (if applicable), and the access token for further authenticated requests.
- Always ensure a valid access token is provided in the request to retrieve the session.

### Route: permissions

`*Route Definition*`: Retrieves all effective permission records assigned to the currently authenticated user.

`*Route Type*`: permissionFetch

_Access Route_: `GET /permissions`

#### Parameters

This route does **not** require any request parameters.

#### Behavior

- Fetches all active permission records (`givenPermissions` entries) associated with the current user session.
- Returns a full array of permission objects.
- Requires a valid session (`access token`) to be available.

```js
// Sample GET /permissions call
axios.get("/permissions", {
  headers: {
    Authorization: "Bearer your-jwt-token",
  },
});
```

**Success Response**

Returns an array of permission objects.

```json
[
  {
    "id": "perm1",
    "permissionName": "adminPanel.access",
    "roleId": "admin",
    "subjectUserId": "d92b9d4c-9b1e-4e95-842e-3fb9c8c1df38",
    "subjectUserGroupId": null,
    "objectId": null,
    "canDo": true,
    "tenantCodename": "store123"
  },
  {
    "id": "perm2",
    "permissionName": "orders.manage",
    "roleId": null,
    "subjectUserId": "d92b9d4c-9b1e-4e95-842e-3fb9c8c1df38",
    "subjectUserGroupId": null,
    "objectId": null,
    "canDo": true,
    "tenantCodename": "store123"
  }
]
```

Each object reflects a single permission grant, aligned with the givenPermissions model:

- `**permissionName**`: The permission the user has.
- `**roleId**`: If the permission was granted through a role. -` **subjectUserId**`: If directly granted to the user.
- `**subjectUserGroupId**`: If granted through a group.
- `**objectId**`: If tied to a specific object (OBAC).
- `**canDo**`: True or false flag to represent if permission is active or restricted.

**Error Responses**

- **401 Unauthorized**: No active session found.

```json
{
  "status": "ERR",
  "message": "No login found"
}
```

- **500 Internal Server Error**: Unexpected error fetching permissions.

**Notes**

- The /permissions route is available across all backend services generated by Mindbricks, not just the auth service.
- Auth service: Fetches permissions freshly from the live database (givenPermissions table).
- Other services: Typically use a cached or projected view of permissions stored in a common ElasticSearch store, optimized for faster authorization checks.

> **Tip**:
> Applications can cache permission results client-side or server-side, but should occasionally refresh by calling this endpoint, especially after login or permission-changing operations.

### Route: permissions/:permissionName

_Route Definition_: Checks whether the current user has access to a specific permission, and provides a list of scoped object exceptions or inclusions.

_Route Type_: permissionScopeCheck

_Access Route_: `GET /permissions/:permissionName`

#### Parameters

| Parameter      | Type   | Required | Population                      |
| -------------- | ------ | -------- | ------------------------------- |
| permissionName | String | Yes      | `request.params.permissionName` |

#### Behavior

- Evaluates whether the current user **has access** to the given `permissionName`.
- Returns a structured object indicating:
  - Whether the permission is generally granted (`canDo`)
  - Which object IDs are explicitly included or excluded from access (`exceptions`)
- Requires a valid session (`access token`).

```js
// Sample GET /permissions/orders.manage
axios.get("/permissions/orders.manage", {
  headers: {
    Authorization: "Bearer your-jwt-token",
  },
});
```

**Success Response**

```json
{
  "canDo": true,
  "exceptions": [
    "a1f2e3d4-xxxx-yyyy-zzzz-object1",
    "b2c3d4e5-xxxx-yyyy-zzzz-object2"
  ]
}
```

- If `canDo` is `true`, the user generally has the permission, but not for the objects listed in `exceptions` (i.e., restrictions).
- If `canDo` is `false`, the user does not have the permission by default — but only for the objects in `exceptions`, they do have permission (i.e., selective overrides).
- The exceptions array contains valid **UUID strings**, each corresponding to an object ID (typically from the data model targeted by the permission).

## Copyright

All sources, documents and other digital materials are copyright of .

## About Us

For more information please visit our website: .

.
.
