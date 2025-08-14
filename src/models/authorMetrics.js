const { sequelize } = require("common");
const { DataTypes } = require("sequelize");

//Aggregated, time-bucketed per-author (user) metrics: articles published, views, followers, earnings, etc.
const AuthorMetrics = sequelize.define(
  "authorMetrics",
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
    },
    authorId: {
      // ID of the author/user.
      type: DataTypes.UUID,
      allowNull: false,
    },
    metricType: {
      // Metric type: articlesPublished, articleViews, followers, earnings, payouts, etc.
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "articlesPublished",
    },
    periodStart: {
      // Start timestamp of aggregation interval in UTC.
      type: DataTypes.DATE,
      allowNull: false,
    },
    value: {
      // Value of the metric (count/sum in period).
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
        fields: ["authorId"],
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
        fields: ["authorId", "metricType", "periodStart"],
        where: { isActive: true },
      },
    ],
  },
);

module.exports = AuthorMetrics;
