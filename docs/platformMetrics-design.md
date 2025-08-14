# Service Design Specification - Object Design for platformMetrics

**blogit-analytics-service** documentation

## Document Overview

This document outlines the object design for the `platformMetrics` model in our application. It includes details about the model's attributes, relationships, and any specific validation or business logic that applies.

## platformMetrics Data Object

### Object Overview

**Description:** Aggregated, time-bucketed platform-wide metrics for the entire publishing ecosystem: user registrations, earnings, payouts, active users, etc.

This object represents a core data structure within the service and acts as the blueprint for database interaction, API generation, and business logic enforcement.
It is defined using the `ObjectSettings` pattern, which governs its behavior, access control, caching strategy, and integration points with other systems such as Stripe and Redis.

### Core Configuration

- **Soft Delete:** Enabled — Determines whether records are marked inactive (`isActive = false`) instead of being physically deleted.
- **Public Access:** No — If enabled, anonymous users may access this object’s data depending on route-level rules.

### Composite Indexes

- **platform_metric_period**: [metricType, periodStart]
  This composite index is defined to optimize query performance for complex queries involving multiple fields.

The index also defines a conflict resolution strategy for duplicate key violations.

When a new record would violate this composite index, the following action will be taken:

**On Duplicate**: `doUpdate`

The existing record will be updated with the new data.No error will be thrown.

### Properties Schema

| Property      | Type   | Required | Description                                                                                                |
| ------------- | ------ | -------- | ---------------------------------------------------------------------------------------------------------- |
| `metricType`  | Enum   | Yes      | Metric type: usersRegistered, articlesPublished, platformEarnings, payouts, engagement, health, retention. |
| `periodStart` | Date   | Yes      | Aggregation window (day/hour/etc) UTC timestamp.                                                           |
| `value`       | Double | Yes      | Value of the metric in this period.                                                                        |

- Required properties are mandatory for creating objects and must be provided in the request body if no default value is set.

### Constant Properties

`metricType` `periodStart`

Constant properties are defined to be immutable after creation, meaning they cannot be updated or changed once set. They are typically used for properties that should remain constant throughout the object's lifecycle.
A property is set to be constant if the `Allow Update` option is set to `false`.

### Auto Update Properties

`value`

An update crud route created with the option `Auto Params` enabled will automatically update these properties with the provided values in the request body.
If you want to update any property in your own business logic not by user input, you can set the `Allow Auto Update` option to false.
These properties will be added to the update route's body parameters and can be updated by the user if any value is provided in the request body.

### Enum Properties

Enum properties are defined with a set of allowed values, ensuring that only valid options can be assigned to them.
The enum options value will be stored as strings in the database,
but when a data object is created an addtional property with the same name plus an idx suffix will be created, which will hold the index of the selected enum option.
You can use the index property to sort by the enum value or when your enum options represent a sequence of values.

- **metricType**: [usersRegistered, articlesPublished, platformEarnings, payouts, activeUsers, engagement, health, retention, complianceEvents]

### Elastic Search Indexing

`metricType` `periodStart`

Properties that are indexed in Elastic Search will be searchable via the Elastic Search API.
While all properties are stored in the elastic search index of the data object, only those marked for Elastic Search indexing will be available for search queries.

### Database Indexing

`metricType` `periodStart`

Properties that are indexed in the database will be optimized for query performance, allowing for faster data retrieval.
Make a property indexed in the database if you want to use it frequently in query filters or sorting.

### Cache Select Properties

`metricType`

Cache select properties are used to collect data from Redis entity cache with a different key than the data object id.
This allows you to cache data that is not directly related to the data object id, but a frequently used filter.

### Filter Properties

`metricType` `periodStart`

Filter properties are used to define parameters that can be used in query filters, allowing for dynamic data retrieval based on user input or predefined criteria.
These properties are automatically mapped as route parameters in the listing CRUD routes that have "Auto Params" enabled.

- **metricType**: Enum has a filter named `metricType`

- **periodStart**: Date has a filter named `periodStart`
