# Service Design Specification - Object Design for analyticsEvent

**blogit-analytics-service** documentation

## Document Overview

This document outlines the object design for the `analyticsEvent` model in our application. It includes details about the model's attributes, relationships, and any specific validation or business logic that applies.

## analyticsEvent Data Object

### Object Overview

**Description:** Raw analytics event log ingested from platform event streams (view, like, purchase, engagement, moderation, etc). Enables replayable, auditable analytics and metrics rollup.

This object represents a core data structure within the service and acts as the blueprint for database interaction, API generation, and business logic enforcement.
It is defined using the `ObjectSettings` pattern, which governs its behavior, access control, caching strategy, and integration points with other systems such as Stripe and Redis.

### Core Configuration

- **Soft Delete:** Enabled — Determines whether records are marked inactive (`isActive = false`) instead of being physically deleted.
- **Public Access:** No — If enabled, anonymous users may access this object’s data depending on route-level rules.

### Composite Indexes

- **event_entity_time**: [eventType, entityId, eventTimestamp]
  This composite index is defined to optimize query performance for complex queries involving multiple fields.

The index also defines a conflict resolution strategy for duplicate key violations.

When a new record would violate this composite index, the following action will be taken:

**On Duplicate**: `throwError`

An error will be thrown, preventing the insertion of conflicting data.

### Properties Schema

| Property         | Type   | Required | Description                                                                                                                                                                   |
| ---------------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `eventType`      | Enum   | Yes      | Type of event (view, like, purchase, payout, comment, moderation, etc).                                                                                                       |
| `entityType`     | Enum   | No       | Type of the entity involved in event (article, author, domain, platform, comment, payout, etc).                                                                               |
| `entityId`       | ID     | No       | ID of the entity referenced (articleId, domainId, userId etc, as per entityType).                                                                                             |
| `userId`         | ID     | No       | ID of user who performed the event/action.                                                                                                                                    |
| `eventTimestamp` | Date   | Yes      | UTC timestamp for when the event occurred (may differ from createdAt, which is ingest time).                                                                                  |
| `details`        | Object | No       | Flexible JSON object/log with event-specific details (e.g., {&#34;amount&#34;: 10, &#34;articleTitle&#34;: &#34;...&#34;, &#34;platformModule&#34;: &#34;monetization&#34;}). |

- Required properties are mandatory for creating objects and must be provided in the request body if no default value is set.

### Constant Properties

`eventType` `entityType` `entityId` `userId` `eventTimestamp` `details`

Constant properties are defined to be immutable after creation, meaning they cannot be updated or changed once set. They are typically used for properties that should remain constant throughout the object's lifecycle.
A property is set to be constant if the `Allow Update` option is set to `false`.

### Enum Properties

Enum properties are defined with a set of allowed values, ensuring that only valid options can be assigned to them.
The enum options value will be stored as strings in the database,
but when a data object is created an addtional property with the same name plus an idx suffix will be created, which will hold the index of the selected enum option.
You can use the index property to sort by the enum value or when your enum options represent a sequence of values.

- **eventType**: [view, like, purchase, payout, comment, bookmark, follow, refund, earn, moderation, login, register, stripeEvent, other]

- **entityType**: [article, author, domain, platform, user, comment, payout, order, earning, moderation, other]

### Elastic Search Indexing

`eventType` `entityType` `entityId` `userId` `eventTimestamp`

Properties that are indexed in Elastic Search will be searchable via the Elastic Search API.
While all properties are stored in the elastic search index of the data object, only those marked for Elastic Search indexing will be available for search queries.

### Database Indexing

`eventType` `entityType` `entityId` `userId` `eventTimestamp`

Properties that are indexed in the database will be optimized for query performance, allowing for faster data retrieval.
Make a property indexed in the database if you want to use it frequently in query filters or sorting.

### Cache Select Properties

`entityId` `userId` `eventTimestamp`

Cache select properties are used to collect data from Redis entity cache with a different key than the data object id.
This allows you to cache data that is not directly related to the data object id, but a frequently used filter.

### Secondary Key Properties

`entityId`

Secondary key properties are used to create an additional indexed identifiers for the data object, allowing for alternative access patterns.
Different than normal indexed properties, secondary keys will act as primary keys and Mindbricks will provide automatic secondary key db utility functions to access the data object by the secondary key.

### Relation Properties

`userId`

Mindbricks supports relations between data objects, allowing you to define how objects are linked together.
You can define relations in the data object properties, which will be used to create foreign key constraints in the database.
For complex joins operations, Mindbricks supportsa BFF pattern, where you can view dynamic and static views based on Elastic Search Indexes.
Use db level relations for simple one-to-one or one-to-many relationships, and use BFF views for complex joins that require multiple data objects to be joined together.

- **userId**: ID
  Relation to `user`.id

The target object is a sibling object, meaning that the relation is a many-to-one or one-to-one relationship from this object to the target.

On Delete: Set Null
Required: No

### Filter Properties

`eventType` `entityType` `entityId` `userId` `eventTimestamp`

Filter properties are used to define parameters that can be used in query filters, allowing for dynamic data retrieval based on user input or predefined criteria.
These properties are automatically mapped as route parameters in the listing CRUD routes that have "Auto Params" enabled.

- **eventType**: Enum has a filter named `eventType`

- **entityType**: Enum has a filter named `entityType`

- **entityId**: ID has a filter named `entityId`

- **userId**: ID has a filter named `userId`

- **eventTimestamp**: Date has a filter named `eventTimestamp`
