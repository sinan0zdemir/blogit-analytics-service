# EVENT GUIDE

## blogit-analytics-service

Collects, processes, and exposes unified analytics data for articles, authors, domains, and the overall publishing platform. Supports dashboards, queries, and events for usage, engagement, earnings, compliance, and admin oversight.

## Architectural Design Credit and Contact Information

The architectural design of this microservice is credited to . For inquiries, feedback, or further information regarding the architecture, please direct your communication to:

Email:

We encourage open communication and welcome any questions or discussions related to the architectural aspects of this microservice.

# Documentation Scope

Welcome to the official documentation for the `Analytics` Service Event descriptions. This guide is dedicated to detailing how to subscribe to and listen for state changes within the `Analytics` Service, offering an exclusive focus on event subscription mechanisms.

**Intended Audience**

This documentation is aimed at developers and integrators looking to monitor `Analytics` Service state changes. It is especially relevant for those wishing to implement or enhance business logic based on interactions with `Analytics` objects.

**Overview**

This section provides detailed instructions on monitoring service events, covering payload structures and demonstrating typical use cases through examples.

# Authentication and Authorization

Access to the `Analytics` service's events is facilitated through the project's Kafka server, which is not accessible to the public. Subscription to a Kafka topic requires being on the same network and possessing valid Kafka user credentials. This document presupposes that readers have existing access to the Kafka server.

Additionally, the service offers a public subscription option via REST for real-time data management in frontend applications, secured through REST API authentication and authorization mechanisms. To subscribe to service events via the REST API, please consult the Realtime REST API Guide.

# Database Events

Database events are triggered at the database layer, automatically and atomically, in response to any modifications at the data level. These events serve to notify subscribers about the creation, update, or deletion of objects within the database, distinct from any overarching business logic.

Listening to database events is particularly beneficial for those focused on tracking changes at the database level. A typical use case for subscribing to database events is to replicate the data store of one service within another service's scope, ensuring data consistency and syncronization across services.

For example, while a business operation such as "approve membership" might generate a high-level business event like `membership-approved`, the underlying database changes could involve multiple state updates to different entities. These might be published as separate events, such as `dbevent-member-updated` and `dbevent-user-updated`, reflecting the granular changes at the database level.

Such detailed eventing provides a robust foundation for building responsive, data-driven applications, enabling fine-grained observability and reaction to the dynamics of the data landscape. It also facilitates the architectural pattern of event sourcing, where state changes are captured as a sequence of events, allowing for high-fidelity data replication and history replay for analytical or auditing purposes.

## DbEvent analyticsEvent-created

**Event topic**: `blogit-analytics-service-dbevent-analyticsevent-created`

This event is triggered upon the creation of a `analyticsEvent` data object in the database. The event payload encompasses the newly created data, encapsulated within the root of the paylod.

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "eventType": "Enum",
  "eventType_": "String",
  "entityType": "Enum",
  "entityType_": "String",
  "entityId": "ID",
  "userId": "ID",
  "eventTimestamp": "Date",
  "details": "Object",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## DbEvent analyticsEvent-updated

**Event topic**: `blogit-analytics-service-dbevent-analyticsevent-updated`

Activation of this event follows the update of a `analyticsEvent` data object. The payload contains the updated information under the `analyticsEvent` attribute, along with the original data prior to update, labeled as `old_analyticsEvent`.

**Event payload**:

```json
{
  "old_analyticsEvent": {
    "id": "ID",
    "_owner": "ID",
    "eventType": "Enum",
    "eventType_": "String",
    "entityType": "Enum",
    "entityType_": "String",
    "entityId": "ID",
    "userId": "ID",
    "eventTimestamp": "Date",
    "details": "Object",
    "isActive": true,
    "recordVersion": "Integer",
    "createdAt": "Date",
    "updatedAt": "Date"
  },
  "analyticsEvent": {
    "id": "ID",
    "_owner": "ID",
    "eventType": "Enum",
    "eventType_": "String",
    "entityType": "Enum",
    "entityType_": "String",
    "entityId": "ID",
    "userId": "ID",
    "eventTimestamp": "Date",
    "details": "Object",
    "isActive": true,
    "recordVersion": "Integer",
    "createdAt": "Date",
    "updatedAt": "Date"
  }
}
```

## DbEvent analyticsEvent-deleted

**Event topic**: `blogit-analytics-service-dbevent-analyticsevent-deleted`

This event announces the deletion of a `analyticsEvent` data object, covering both hard deletions (permanent removal) and soft deletions (where the `isActive` attribute is set to false). Regardless of the deletion type, the event payload will present the data as it was immediately before deletion, highlighting an `isActive` status of false for soft deletions.

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "eventType": "Enum",
  "eventType_": "String",
  "entityType": "Enum",
  "entityType_": "String",
  "entityId": "ID",
  "userId": "ID",
  "eventTimestamp": "Date",
  "details": "Object",
  "isActive": false,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## DbEvent articleMetrics-created

**Event topic**: `blogit-analytics-service-dbevent-articlemetrics-created`

This event is triggered upon the creation of a `articleMetrics` data object in the database. The event payload encompasses the newly created data, encapsulated within the root of the paylod.

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "articleId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## DbEvent articleMetrics-updated

**Event topic**: `blogit-analytics-service-dbevent-articlemetrics-updated`

Activation of this event follows the update of a `articleMetrics` data object. The payload contains the updated information under the `articleMetrics` attribute, along with the original data prior to update, labeled as `old_articleMetrics`.

**Event payload**:

```json
{
  "old_articleMetrics": {
    "id": "ID",
    "_owner": "ID",
    "articleId": "ID",
    "metricType": "Enum",
    "metricType_": "String",
    "periodStart": "Date",
    "value": "Double",
    "isActive": true,
    "recordVersion": "Integer",
    "createdAt": "Date",
    "updatedAt": "Date"
  },
  "articleMetrics": {
    "id": "ID",
    "_owner": "ID",
    "articleId": "ID",
    "metricType": "Enum",
    "metricType_": "String",
    "periodStart": "Date",
    "value": "Double",
    "isActive": true,
    "recordVersion": "Integer",
    "createdAt": "Date",
    "updatedAt": "Date"
  }
}
```

## DbEvent articleMetrics-deleted

**Event topic**: `blogit-analytics-service-dbevent-articlemetrics-deleted`

This event announces the deletion of a `articleMetrics` data object, covering both hard deletions (permanent removal) and soft deletions (where the `isActive` attribute is set to false). Regardless of the deletion type, the event payload will present the data as it was immediately before deletion, highlighting an `isActive` status of false for soft deletions.

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "articleId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": false,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## DbEvent authorMetrics-created

**Event topic**: `blogit-analytics-service-dbevent-authormetrics-created`

This event is triggered upon the creation of a `authorMetrics` data object in the database. The event payload encompasses the newly created data, encapsulated within the root of the paylod.

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "authorId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## DbEvent authorMetrics-updated

**Event topic**: `blogit-analytics-service-dbevent-authormetrics-updated`

Activation of this event follows the update of a `authorMetrics` data object. The payload contains the updated information under the `authorMetrics` attribute, along with the original data prior to update, labeled as `old_authorMetrics`.

**Event payload**:

```json
{
  "old_authorMetrics": {
    "id": "ID",
    "_owner": "ID",
    "authorId": "ID",
    "metricType": "Enum",
    "metricType_": "String",
    "periodStart": "Date",
    "value": "Double",
    "isActive": true,
    "recordVersion": "Integer",
    "createdAt": "Date",
    "updatedAt": "Date"
  },
  "authorMetrics": {
    "id": "ID",
    "_owner": "ID",
    "authorId": "ID",
    "metricType": "Enum",
    "metricType_": "String",
    "periodStart": "Date",
    "value": "Double",
    "isActive": true,
    "recordVersion": "Integer",
    "createdAt": "Date",
    "updatedAt": "Date"
  }
}
```

## DbEvent authorMetrics-deleted

**Event topic**: `blogit-analytics-service-dbevent-authormetrics-deleted`

This event announces the deletion of a `authorMetrics` data object, covering both hard deletions (permanent removal) and soft deletions (where the `isActive` attribute is set to false). Regardless of the deletion type, the event payload will present the data as it was immediately before deletion, highlighting an `isActive` status of false for soft deletions.

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "authorId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": false,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## DbEvent domainMetrics-created

**Event topic**: `blogit-analytics-service-dbevent-domainmetrics-created`

This event is triggered upon the creation of a `domainMetrics` data object in the database. The event payload encompasses the newly created data, encapsulated within the root of the paylod.

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "domainId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## DbEvent domainMetrics-updated

**Event topic**: `blogit-analytics-service-dbevent-domainmetrics-updated`

Activation of this event follows the update of a `domainMetrics` data object. The payload contains the updated information under the `domainMetrics` attribute, along with the original data prior to update, labeled as `old_domainMetrics`.

**Event payload**:

```json
{
  "old_domainMetrics": {
    "id": "ID",
    "_owner": "ID",
    "domainId": "ID",
    "metricType": "Enum",
    "metricType_": "String",
    "periodStart": "Date",
    "value": "Double",
    "isActive": true,
    "recordVersion": "Integer",
    "createdAt": "Date",
    "updatedAt": "Date"
  },
  "domainMetrics": {
    "id": "ID",
    "_owner": "ID",
    "domainId": "ID",
    "metricType": "Enum",
    "metricType_": "String",
    "periodStart": "Date",
    "value": "Double",
    "isActive": true,
    "recordVersion": "Integer",
    "createdAt": "Date",
    "updatedAt": "Date"
  }
}
```

## DbEvent domainMetrics-deleted

**Event topic**: `blogit-analytics-service-dbevent-domainmetrics-deleted`

This event announces the deletion of a `domainMetrics` data object, covering both hard deletions (permanent removal) and soft deletions (where the `isActive` attribute is set to false). Regardless of the deletion type, the event payload will present the data as it was immediately before deletion, highlighting an `isActive` status of false for soft deletions.

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "domainId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": false,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## DbEvent platformMetrics-created

**Event topic**: `blogit-analytics-service-dbevent-platformmetrics-created`

This event is triggered upon the creation of a `platformMetrics` data object in the database. The event payload encompasses the newly created data, encapsulated within the root of the paylod.

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## DbEvent platformMetrics-updated

**Event topic**: `blogit-analytics-service-dbevent-platformmetrics-updated`

Activation of this event follows the update of a `platformMetrics` data object. The payload contains the updated information under the `platformMetrics` attribute, along with the original data prior to update, labeled as `old_platformMetrics`.

**Event payload**:

```json
{
  "old_platformMetrics": {
    "id": "ID",
    "_owner": "ID",
    "metricType": "Enum",
    "metricType_": "String",
    "periodStart": "Date",
    "value": "Double",
    "isActive": true,
    "recordVersion": "Integer",
    "createdAt": "Date",
    "updatedAt": "Date"
  },
  "platformMetrics": {
    "id": "ID",
    "_owner": "ID",
    "metricType": "Enum",
    "metricType_": "String",
    "periodStart": "Date",
    "value": "Double",
    "isActive": true,
    "recordVersion": "Integer",
    "createdAt": "Date",
    "updatedAt": "Date"
  }
}
```

## DbEvent platformMetrics-deleted

**Event topic**: `blogit-analytics-service-dbevent-platformmetrics-deleted`

This event announces the deletion of a `platformMetrics` data object, covering both hard deletions (permanent removal) and soft deletions (where the `isActive` attribute is set to false). Regardless of the deletion type, the event payload will present the data as it was immediately before deletion, highlighting an `isActive` status of false for soft deletions.

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": false,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

# ElasticSearch Index Events

Within the `Analytics` service, most data objects are mirrored in ElasticSearch indices, ensuring these indices remain syncronized with their database counterparts through creation, updates, and deletions. These indices serve dual purposes: they act as a data source for external services and furnish aggregated data tailored to enhance frontend user experiences. Consequently, an ElasticSearch index might encapsulate data in its original form or aggregate additional information from other data objects.

These aggregations can include both one-to-one and one-to-many relationships not only with database objects within the same service but also across different services. This capability allows developers to access comprehensive, aggregated data efficiently. By subscribing to ElasticSearch index events, developers are notified when an index is updated and can directly obtain the aggregated entity within the event payload, bypassing the need for separate ElasticSearch queries.

It's noteworthy that some services may augment another service's index by appending to the entity’s `extends` object. In such scenarios, an `*-extended` event will contain only the newly added data. Should you require the complete dataset, you would need to retrieve the full ElasticSearch index entity using the provided ID.

This approach to indexing and event handling facilitates a modular, interconnected architecture where services can seamlessly integrate and react to changes, enriching the overall data ecosystem and enabling more dynamic, responsive applications.

## Index Event analyticsevent-created

**Event topic**: `elastic-index-blogit_analyticsevent-created`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "eventType": "Enum",
  "eventType_": "String",
  "entityType": "Enum",
  "entityType_": "String",
  "entityId": "ID",
  "userId": "ID",
  "eventTimestamp": "Date",
  "details": "Object",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event analyticsevent-updated

**Event topic**: `elastic-index-blogit_analyticsevent-created`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "eventType": "Enum",
  "eventType_": "String",
  "entityType": "Enum",
  "entityType_": "String",
  "entityId": "ID",
  "userId": "ID",
  "eventTimestamp": "Date",
  "details": "Object",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event analyticsevent-deleted

**Event topic**: `elastic-index-blogit_analyticsevent-deleted`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "eventType": "Enum",
  "eventType_": "String",
  "entityType": "Enum",
  "entityType_": "String",
  "entityId": "ID",
  "userId": "ID",
  "eventTimestamp": "Date",
  "details": "Object",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event analyticsevent-extended

**Event topic**: `elastic-index-blogit_analyticsevent-extended`

**Event payload**:

```js
{
  id: id,
  extends: {
    [extendName]: "Object",
    [extendName + "_count"]: "Number",
  },
}
```

# Route Events

Route events are emitted following the successful execution of a route. While most routes perform CRUD (Create, Read, Update, Delete) operations on data objects, resulting in route events that closely resemble database events, there are distinctions worth noting. A single route execution might trigger multiple CRUD actions and ElasticSearch indexing operations. However, for those primarily concerned with the overarching business logic and its outcomes, listening to the consolidated route event, published once at the conclusion of the route's execution, is more pertinent.

Moreover, routes often deliver aggregated data beyond the primary database object, catering to specific client needs. For instance, creating a data object via a route might not only return the entity's data but also route-specific metrics, such as the executing user's permissions related to the entity. Alternatively, a route might automatically generate default child entities following the creation of a parent object. Consequently, the route event encapsulates a unified dataset encompassing both the parent and its children, in contrast to individual events triggered for each entity created. Therefore, subscribing to route events can offer a richer, more contextually relevant set of information aligned with business logic.

The payload of a route event mirrors the REST response JSON of the route, providing a direct and comprehensive reflection of the data and metadata communicated to the client. This ensures that subscribers to route events receive a payload that encapsulates both the primary data involved and any additional information deemed significant at the business level, facilitating a deeper understanding and integration of the service's functional outcomes.

## Index Event articlemetrics-created

**Event topic**: `elastic-index-blogit_articlemetrics-created`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "articleId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event articlemetrics-updated

**Event topic**: `elastic-index-blogit_articlemetrics-created`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "articleId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event articlemetrics-deleted

**Event topic**: `elastic-index-blogit_articlemetrics-deleted`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "articleId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event articlemetrics-extended

**Event topic**: `elastic-index-blogit_articlemetrics-extended`

**Event payload**:

```js
{
  id: id,
  extends: {
    [extendName]: "Object",
    [extendName + "_count"]: "Number",
  },
}
```

# Route Events

Route events are emitted following the successful execution of a route. While most routes perform CRUD (Create, Read, Update, Delete) operations on data objects, resulting in route events that closely resemble database events, there are distinctions worth noting. A single route execution might trigger multiple CRUD actions and ElasticSearch indexing operations. However, for those primarily concerned with the overarching business logic and its outcomes, listening to the consolidated route event, published once at the conclusion of the route's execution, is more pertinent.

Moreover, routes often deliver aggregated data beyond the primary database object, catering to specific client needs. For instance, creating a data object via a route might not only return the entity's data but also route-specific metrics, such as the executing user's permissions related to the entity. Alternatively, a route might automatically generate default child entities following the creation of a parent object. Consequently, the route event encapsulates a unified dataset encompassing both the parent and its children, in contrast to individual events triggered for each entity created. Therefore, subscribing to route events can offer a richer, more contextually relevant set of information aligned with business logic.

The payload of a route event mirrors the REST response JSON of the route, providing a direct and comprehensive reflection of the data and metadata communicated to the client. This ensures that subscribers to route events receive a payload that encapsulates both the primary data involved and any additional information deemed significant at the business level, facilitating a deeper understanding and integration of the service's functional outcomes.

## Index Event authormetrics-created

**Event topic**: `elastic-index-blogit_authormetrics-created`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "authorId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event authormetrics-updated

**Event topic**: `elastic-index-blogit_authormetrics-created`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "authorId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event authormetrics-deleted

**Event topic**: `elastic-index-blogit_authormetrics-deleted`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "authorId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event authormetrics-extended

**Event topic**: `elastic-index-blogit_authormetrics-extended`

**Event payload**:

```js
{
  id: id,
  extends: {
    [extendName]: "Object",
    [extendName + "_count"]: "Number",
  },
}
```

# Route Events

Route events are emitted following the successful execution of a route. While most routes perform CRUD (Create, Read, Update, Delete) operations on data objects, resulting in route events that closely resemble database events, there are distinctions worth noting. A single route execution might trigger multiple CRUD actions and ElasticSearch indexing operations. However, for those primarily concerned with the overarching business logic and its outcomes, listening to the consolidated route event, published once at the conclusion of the route's execution, is more pertinent.

Moreover, routes often deliver aggregated data beyond the primary database object, catering to specific client needs. For instance, creating a data object via a route might not only return the entity's data but also route-specific metrics, such as the executing user's permissions related to the entity. Alternatively, a route might automatically generate default child entities following the creation of a parent object. Consequently, the route event encapsulates a unified dataset encompassing both the parent and its children, in contrast to individual events triggered for each entity created. Therefore, subscribing to route events can offer a richer, more contextually relevant set of information aligned with business logic.

The payload of a route event mirrors the REST response JSON of the route, providing a direct and comprehensive reflection of the data and metadata communicated to the client. This ensures that subscribers to route events receive a payload that encapsulates both the primary data involved and any additional information deemed significant at the business level, facilitating a deeper understanding and integration of the service's functional outcomes.

## Index Event domainmetrics-created

**Event topic**: `elastic-index-blogit_domainmetrics-created`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "domainId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event domainmetrics-updated

**Event topic**: `elastic-index-blogit_domainmetrics-created`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "domainId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event domainmetrics-deleted

**Event topic**: `elastic-index-blogit_domainmetrics-deleted`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "domainId": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event domainmetrics-extended

**Event topic**: `elastic-index-blogit_domainmetrics-extended`

**Event payload**:

```js
{
  id: id,
  extends: {
    [extendName]: "Object",
    [extendName + "_count"]: "Number",
  },
}
```

# Route Events

Route events are emitted following the successful execution of a route. While most routes perform CRUD (Create, Read, Update, Delete) operations on data objects, resulting in route events that closely resemble database events, there are distinctions worth noting. A single route execution might trigger multiple CRUD actions and ElasticSearch indexing operations. However, for those primarily concerned with the overarching business logic and its outcomes, listening to the consolidated route event, published once at the conclusion of the route's execution, is more pertinent.

Moreover, routes often deliver aggregated data beyond the primary database object, catering to specific client needs. For instance, creating a data object via a route might not only return the entity's data but also route-specific metrics, such as the executing user's permissions related to the entity. Alternatively, a route might automatically generate default child entities following the creation of a parent object. Consequently, the route event encapsulates a unified dataset encompassing both the parent and its children, in contrast to individual events triggered for each entity created. Therefore, subscribing to route events can offer a richer, more contextually relevant set of information aligned with business logic.

The payload of a route event mirrors the REST response JSON of the route, providing a direct and comprehensive reflection of the data and metadata communicated to the client. This ensures that subscribers to route events receive a payload that encapsulates both the primary data involved and any additional information deemed significant at the business level, facilitating a deeper understanding and integration of the service's functional outcomes.

## Index Event platformmetrics-created

**Event topic**: `elastic-index-blogit_platformmetrics-created`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event platformmetrics-updated

**Event topic**: `elastic-index-blogit_platformmetrics-created`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event platformmetrics-deleted

**Event topic**: `elastic-index-blogit_platformmetrics-deleted`

**Event payload**:

```json
{
  "id": "ID",
  "_owner": "ID",
  "metricType": "Enum",
  "metricType_": "String",
  "periodStart": "Date",
  "value": "Double",
  "isActive": true,
  "recordVersion": "Integer",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Index Event platformmetrics-extended

**Event topic**: `elastic-index-blogit_platformmetrics-extended`

**Event payload**:

```js
{
  id: id,
  extends: {
    [extendName]: "Object",
    [extendName + "_count"]: "Number",
  },
}
```

# Route Events

Route events are emitted following the successful execution of a route. While most routes perform CRUD (Create, Read, Update, Delete) operations on data objects, resulting in route events that closely resemble database events, there are distinctions worth noting. A single route execution might trigger multiple CRUD actions and ElasticSearch indexing operations. However, for those primarily concerned with the overarching business logic and its outcomes, listening to the consolidated route event, published once at the conclusion of the route's execution, is more pertinent.

Moreover, routes often deliver aggregated data beyond the primary database object, catering to specific client needs. For instance, creating a data object via a route might not only return the entity's data but also route-specific metrics, such as the executing user's permissions related to the entity. Alternatively, a route might automatically generate default child entities following the creation of a parent object. Consequently, the route event encapsulates a unified dataset encompassing both the parent and its children, in contrast to individual events triggered for each entity created. Therefore, subscribing to route events can offer a richer, more contextually relevant set of information aligned with business logic.

The payload of a route event mirrors the REST response JSON of the route, providing a direct and comprehensive reflection of the data and metadata communicated to the client. This ensures that subscribers to route events receive a payload that encapsulates both the primary data involved and any additional information deemed significant at the business level, facilitating a deeper understanding and integration of the service's functional outcomes.

# Copyright

All sources, documents and other digital materials are copyright of .

# About Us

For more information please visit our website: .

.
.
