const mongoose = require('mongoose');

const ClientSchema = new mongoose.Schema(
  {
    broker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
    },
    phone: { type: String, trim: true },
    accountBalance: { type: Number, default: 0, min: 0 },
    riskProfile: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

ClientSchema.index({ broker: 1, email: 1 }, { unique: true });

module.exports = mongoose.model('Client', ClientSchema);
