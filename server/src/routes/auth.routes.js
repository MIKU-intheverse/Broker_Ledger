const express = require('express');
const { body } = require('express-validator');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const requireAuth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('employeeId').trim().notEmpty().withMessage('Employee ID is required'),
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { name, employeeId, username, password } = req.body;

    const existing = await User.findOne({ username: username.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'That username is already taken' });
    }

    // Password hashing happens in the User pre-save hook, never here.
    const user = await User.create({ name, employeeId, username, password });

    res.status(201).json({
      message: 'Registered successfully',
      token: generateToken(user),
      user,
    });
  })
);

router.post(
  '/login',
  [
    body('username').trim().notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    // .select('+password') because the schema hides it by default.
    const user = await User.findOne({ username: username.toLowerCase() }).select('+password');
    const genericError = { message: 'Invalid username or password' };

    if (!user) return res.status(401).json(genericError);

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json(genericError);

    res.json({
      message: 'Logged in successfully',
      token: generateToken(user),
      user,
    });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user });
  })
);

module.exports = router;
