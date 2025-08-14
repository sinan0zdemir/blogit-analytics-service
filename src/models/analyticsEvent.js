const { sequelize } = require("common");
const { DataTypes } = require("sequelize");

//Raw analytics event log ingested from platform event streams (view, like, purchase, engagement, moderation, etc). Enables replayable, auditable analytics and metrics rollup.
const AnalyticsEvent = sequelize.define(
  "analyticsEvent",
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
    },
    eventType: {
      // Type of event (view, like, purchase, payout, comment, moderation, etc).
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "view",
    },
    entityType: {
      // Type of the entity involved in event (article, author, domain, platform, comment, payout, etc).
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "article",
    },
    entityId: {
      // ID of the entity referenced (articleId, domainId, userId etc, as per entityType).
      type: DataTypes.UUID,
      allowNull: true,
    },
    userId: {
      // ID of user who performed the event/action.
      type: DataTypes.UUID,
      allowNull: true,
    },
    eventTimestamp: {
      // UTC timestamp for when the event occurred (may differ from createdAt, which is ingest time).
      type: DataTypes.DATE,
      allowNull: false,
    },
    details: {
      // Flexible JSON object/log with event-specific details (e.g., {"amount": 10, "articleTitle": "...", "platformModule": "monetization"}).
      type: DataTypes.JSONB,
      allowNull: true,
    },
    isActive: {
      // isActive property will be set to false when deleted
      // so that the document will be archived
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: true,
    },
  },
  {
    indexes: [
      {
        unique: false,
        fields: ["eventType"],
      },
      {
        unique: false,
        fields: ["entityType"],
      },
      {
        unique: false,
        fields: ["entityId"],
      },
      {
        unique: false,
        fields: ["userId"],
      },
      {
        unique: false,
        fields: ["eventTimestamp"],
      },

      {
        unique: true,
        fields: ["eventType", "entityId", "eventTimestamp"],
        where: { isActive: true },
      },
    ],
  },
);

module.exports = AnalyticsEvent;
