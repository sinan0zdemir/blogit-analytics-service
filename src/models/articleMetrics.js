const { sequelize } = require("common");
const { DataTypes } = require("sequelize");

//Aggregated, time-bucketed metric/log table for per-article analytics (e.g., daily views, likes, comments, earnings, revenue, etc).
const ArticleMetrics = sequelize.define(
  "articleMetrics",
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
    },
    articleId: {
      // ID of the article.
      type: DataTypes.UUID,
      allowNull: false,
    },
    metricType: {
      // Metric type: view, like, comment, revenue, earning, payout, bookmark, readTime, etc.
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "views",
    },
    periodStart: {
      // Start timestamp of aggregation interval (e.g. day/hour/month) in UTC.
      type: DataTypes.DATE,
      allowNull: false,
    },
    value: {
      // Value of the metric (count or sum of values in period).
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
        fields: ["articleId"],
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
        fields: ["articleId", "metricType", "periodStart"],
        where: { isActive: true },
      },
    ],
  },
);

module.exports = ArticleMetrics;
