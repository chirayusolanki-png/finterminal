const express = require('express');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// GET /api/analytics/summary?month=&year=
router.get('/summary', async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const summary = await Transaction.aggregate([
      { $match: { user: req.user._id, date: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    const result = { income: 0, expense: 0, incomeCount: 0, expenseCount: 0 };
    summary.forEach(s => {
      if (s._id === 'income') { result.income = s.total; result.incomeCount = s.count; }
      if (s._id === 'expense') { result.expense = s.total; result.expenseCount = s.count; }
    });
    result.balance = result.income - result.expense;
    result.savingsRate = result.income > 0
      ? Math.round(((result.income - result.expense) / result.income) * 100)
      : 0;

    res.json({ summary: result, month, year });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/by-category?type=expense&month=&year=
router.get('/by-category', async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();
    const type = req.query.type || 'expense';

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const data = await Transaction.aggregate([
      { $match: { user: req.user._id, type, date: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ]);

    const totalAmount = data.reduce((sum, d) => sum + d.total, 0);
    const result = data.map(d => ({
      category: d._id,
      total: d.total,
      count: d.count,
      percentage: totalAmount > 0 ? Math.round((d.total / totalAmount) * 100) : 0
    }));

    res.json({ categories: result, total: totalAmount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/trend?months=6
router.get('/trend', async (req, res) => {
  try {
    const months = parseInt(req.query.months) || 6;
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);

    const data = await Transaction.aggregate([
      { $match: { user: req.user._id, date: { $gte: startDate } } },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type'
          },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Build structured response
    const trendMap = {};
    data.forEach(d => {
      const key = `${d._id.year}-${String(d._id.month).padStart(2, '0')}`;
      if (!trendMap[key]) trendMap[key] = { month: key, income: 0, expense: 0 };
      trendMap[key][d._id.type] = d.total;
    });

    const trend = Object.values(trendMap).map(t => ({
      ...t,
      balance: t.income - t.expense
    }));

    res.json({ trend });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/top-expenses?limit=5&month=&year=
router.get('/top-expenses', async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();
    const limit = parseInt(req.query.limit) || 5;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const transactions = await Transaction.find({
      user: req.user._id,
      type: 'expense',
      date: { $gte: startDate, $lte: endDate }
    }).sort({ amount: -1 }).limit(limit);

    res.json({ transactions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
