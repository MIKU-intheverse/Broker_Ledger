const express = require('express');
const { body, param } = require('express-validator');
const asyncHandler = require('express-async-handler');
const Client = require('../models/Client');
const requireAuth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const clients = await Client.find({ broker: req.user._id }).sort({ createdAt: -1 });
    res.json({ clients });
  })
);

router.get(
  '/:id',
  [param('id').isMongoId()],
  validate,
  asyncHandler(async (req, res) => {
    const client = await Client.findOne({ _id: req.params.id, broker: req.user._id });
    if (!client) return res.status(404).json({ message: 'Client not found' });
    res.json({ client });
  })
);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('A valid email is required'),
    body('phone').optional().trim(),
    body('accountBalance').optional().isFloat({ min: 0 }),
    body('riskProfile').optional().isIn(['low', 'medium', 'high']),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const client = await Client.create({ ...req.body, broker: req.user._id });
    res.status(201).json({ client });
  })
);

router.put(
  '/:id',
  [
    param('id').isMongoId(),
    body('name').optional().trim().notEmpty(),
    body('email').optional().isEmail(),
    body('accountBalance').optional().isFloat({ min: 0 }),
    body('riskProfile').optional().isIn(['low', 'medium', 'high']),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const client = await Client.findOneAndUpdate(
      { _id: req.params.id, broker: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!client) return res.status(404).json({ message: 'Client not found' });
    res.json({ client });
  })
);

router.delete(
  '/:id',
  [param('id').isMongoId()],
  validate,
  asyncHandler(async (req, res) => {
    const client = await Client.findOneAndDelete({ _id: req.params.id, broker: req.user._id });
    if (!client) return res.status(404).json({ message: 'Client not found' });
    res.json({ message: 'Client deleted' });
  })
);

module.exports = router;
