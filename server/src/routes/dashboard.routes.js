const express = require('express');
const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Client = require('../models/Client');
const Trade = require('../models/Trade');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get(
  '/summary',
  asyncHandler(async (req, res) => {
    const brokerId = req.user._id;

    const [clientCount, tradeStats, bySymbol, recentTrades] = await Promise.all([
      Client.countDocuments({ broker: brokerId }),

      Trade.aggregate([
        { $match: { broker: brokerId } },
        {
          $group: {
            _id: null,
            totalTrades: { $sum: 1 },
            totalVolume: { $sum: { $multiply: ['$quantity', '$price'] } },
            buyVolume: {
              $sum: { $cond: [{ $eq: ['$side', 'buy'] }, { $multiply: ['$quantity', '$price'] }, 0] },
            },
            sellVolume: {
              $sum: { $cond: [{ $eq: ['$side', 'sell'] }, { $multiply: ['$quantity', '$price'] }, 0] },
            },
          },
        },
      ]),

      Trade.aggregate([
        { $match: { broker: brokerId } },
        {
          $group: {
            _id: '$symbol',
            trades: { $sum: 1 },
            volume: { $sum: { $multiply: ['$quantity', '$price'] } },
          },
        },
        { $sort: { volume: -1 } },
        { $limit: 5 },
      ]),

      Trade.find({ broker: brokerId })
        .populate('client', 'name')
        .sort({ tradedAt: -1 })
        .limit(8),
    ]);

    const stats = tradeStats[0] || { totalTrades: 0, totalVolume: 0, buyVolume: 0, sellVolume: 0 };

    res.json({
      clientCount,
      totalTrades: stats.totalTrades,
      totalVolume: stats.totalVolume,
      buyVolume: stats.buyVolume,
      sellVolume: stats.sellVolume,
      topSymbols: bySymbol.map((s) => ({ symbol: s._id, trades: s.trades, volume: s.volume })),
      recentTrades,
    });
  })
);

module.exports = router;
