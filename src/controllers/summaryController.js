import asyncHandler from "../middleware/asyncHandler.js";
import Record from "../models/Record.js";
import { buildRecordFilter } from "./recordController.js";

const getDashboardSummary = asyncHandler(async (req, res) => {
  const query = req.validated?.query || req.query;
  const baseFilter = buildRecordFilter(query, req.user.role, req.user._id);
  baseFilter.isDeleted = false;

  const [totals, categoryTotals, trends, recentActivity] = await Promise.all([
    Record.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]),
    Record.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: "$category",
          income: {
            $sum: {
              $cond: [{ $eq: ["$type", "income"] }, "$amount", 0],
            },
          },
          expense: {
            $sum: {
              $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Record.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id:
            query.groupBy === "week"
              ? { year: { $isoWeekYear: "$date" }, week: { $isoWeek: "$date" } }
              : { year: { $year: "$date" }, month: { $month: "$date" } },
          income: {
            $sum: {
              $cond: [{ $eq: ["$type", "income"] }, "$amount", 0],
            },
          },
          expense: {
            $sum: {
              $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0],
            },
          },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1, "_id.week": 1 } },
    ]),
    Record.find(baseFilter)
      .sort({ date: -1, createdAt: -1 })
      .limit(10)
      .populate("createdBy", "name role")
      .lean(),
  ]);

  const totalIncome = totals.find((item) => item._id === "income")?.total ?? 0;
  const totalExpenses =
    totals.find((item) => item._id === "expense")?.total ?? 0;

  res.json({
    totals: {
      income: totalIncome,
      expenses: totalExpenses,
      netBalance: totalIncome - totalExpenses,
    },
    categoryTotals,
    trends: trends.map((t) => ({
      period: t._id,
      income: t.income,
      expenses: t.expense,
      net: t.income - t.expense,
    })),
    recentActivity,
  });
});

export { getDashboardSummary };
