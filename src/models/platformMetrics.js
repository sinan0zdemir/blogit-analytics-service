const { sequelize } = require("common");
const { DataTypes } = require("sequelize");

//Aggregated, time-bucketed platform-wide metrics for the entire publishing ecosystem: user registrations, earnings, payouts, active users, etc.
const PlatformMetrics = sequelize.define(
  "platformMetrics",
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
    },
    metricType: {
      // Metric type: usersRegistered, articlesPublished, platformEarnings, payouts, engagement, health, retention.
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "usersRegistered",
    },
    periodStart: {
      // Aggregation window (day/hour/etc) UTC timestamp.
      type: DataTypes.DATE,
      allowNull: false,
    },
    value: {
      // Value of the metric in this period.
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
        fields: ["metricType"],
      },
      {
        unique: false,
        fields: ["periodStart"],
      },

      {
        unique: true,
        fields: ["metricType", "periodStart"],
        where: { isActive: true },
      },
    ],
  },
);

module.exports = PlatformMetrics;
