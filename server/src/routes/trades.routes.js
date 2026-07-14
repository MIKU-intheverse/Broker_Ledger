const express = require('express');
const multer = require('multer');
const { body, param } = require('express-validator');
const asyncHandler = require('express-async-handler');
const { parse } = require('csv-parse/sync');
const Trade = require('../models/Trade');
const Client = require('../models/Client');
const requireAuth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(requireAuth);

// Keep uploads in memory (not written to disk) and cap size at 1MB —
// this is a CSV of trade rows, not a file store.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'text/csv' && !file.originalname.endsWith('.csv')) {
      return cb(new Error('Only .csv files are accepted'));
    }
    cb(null, true);
  },
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = { broker: req.user._id };
    if (req.query.client) filter.client = req.query.client;

    const trades = await Trade.find(filter).populate('client', 'name email').sort({ tradedAt: -1 });
    res.json({ trades });
  })
);

router.post(
  '/',
  [
    body('client').isMongoId().withMessage('A valid client id is required'),
    body('symbol').trim().notEmpty().withMessage('Symbol is required'),
    body('side').isIn(['buy', 'sell']).withMessage('Side must be buy or sell'),
    body('quantity').isFloat({ gt: 0 }).withMessage('Quantity must be greater than 0'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be 0 or greater'),
    body('tradedAt').optional().isISO8601(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const client = await Client.findOne({ _id: req.body.client, broker: req.user._id });
    if (!client) return res.status(404).json({ message: 'Client not found for this broker' });

    const trade = await Trade.create({ ...req.body, broker: req.user._id });
    res.status(201).json({ trade });
  })
);

// Bulk-import trades from a CSV: symbol,side,quantity,price,tradedAt
// Expects a `client` id in the body identifying which client these trades belong to.
router.post(
  '/upload',
  upload.single('file'),
  [body('client').isMongoId().withMessage('A valid client id is required')],
  validate,
  asyncHandler(async (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No CSV file was provided' });

    const client = await Client.findOne({ _id: req.body.client, broker: req.user._id });
    if (!client) return res.status(404).json({ message: 'Client not found for this broker' });

    let rows;
    try {
      rows = parse(req.file.buffer, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } catch (err) {
      return res.status(400).json({ message: `Could not parse CSV: ${err.message}` });
    }

    const errors = [];
    const toInsert = [];

    rows.forEach((row, i) => {
      const rowNum = i + 2; // +1 for header row, +1 for 1-indexing
      const symbol = (row.symbol || '').trim().toUpperCase();
      const side = (row.side || '').trim().toLowerCase();
      const quantity = Number(row.quantity);
      const price = Number(row.price);
      const tradedAt = row.tradedAt ? new Date(row.tradedAt) : new Date();

      if (!symbol) errors.push(`Row ${rowNum}: missing symbol`);
      if (!['buy', 'sell'].includes(side)) errors.push(`Row ${rowNum}: side must be buy or sell`);
      if (!Number.isFinite(quantity) || quantity <= 0) errors.push(`Row ${rowNum}: invalid quantity`);
      if (!Number.isFinite(price) || price < 0) errors.push(`Row ${rowNum}: invalid price`);
      if (Number.isNaN(tradedAt.getTime())) errors.push(`Row ${rowNum}: invalid tradedAt date`);

      if (symbol && ['buy', 'sell'].includes(side) && Number.isFinite(quantity) && quantity > 0 && Number.isFinite(price) && price >= 0) {
        toInsert.push({
          broker: req.user._id,
          client: client._id,
          symbol,
          side,
          quantity,
          price,
          tradedAt,
        });
      }
    });

    if (toInsert.length === 0) {
      return res.status(400).json({ message: 'No valid rows found in CSV', errors });
    }

    const inserted = await Trade.insertMany(toInsert);

    res.status(201).json({
      message: `Imported ${inserted.length} of ${rows.length} rows`,
      imported: inserted.length,
      skipped: rows.length - inserted.length,
      errors,
    });
  })
);

router.delete(
  '/:id',
  [param('id').isMongoId()],
  validate,
  asyncHandler(async (req, res) => {
    const trade = await Trade.findOneAndDelete({ _id: req.params.id, broker: req.user._id });
    if (!trade) return res.status(404).json({ message: 'Trade not found' });
    res.json({ message: 'Trade deleted' });
  })
);

module.exports = router;
