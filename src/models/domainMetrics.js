const { sequelize } = require("common");
const { DataTypes } = require("sequelize");

//Aggregated, time-bucketed per-domain (community) analytics: article count, membership, engagement, earnings, etc.
const DomainMetrics = sequelize.define(
  "domainMetrics",
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
    },
    domainId: {
      // ID of the domain (community).
      type: DataTypes.UUID,
      allowNull: false,
    },
    metricType: {
      // Metric type: articles, members, earnings, payouts, engagement.
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "articles",
    },
    periodStart: {
      // Aggregation window (day/hour/etc) UTC timestamp.
      type: DataTypes.DATE,
      allowNull: false,
    },
    value: {
      // Value of the metric (count or sum in period).
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0,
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
        fields: ["domainId"],
      },
      {
        unique: false,
        fields: ["metricType"],
      },
      {
        unique: false,
        fields: ["periodStart"],
      },

      {
        unique: true,
        fields: ["domainId", "metricType", "periodStart"],
        where: { isActive: true },
      },
    ],
  },
);

module.exports = DomainMetrics;
