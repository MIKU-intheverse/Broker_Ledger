const mongoose = require('mongoose');

const TradeSchema = new mongoose.Schema(
  {
    broker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true, index: true },
    symbol: { type: String, required: true, trim: true, uppercase: true },
    side: { type: String, enum: ['buy', 'sell'], required: true },
    quantity: { type: Number, required: true, min: 0.0001 },
    price: { type: Number, required: true, min: 0 },
    tradedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Total consideration for the trade, computed on the fly (not stored,
// so it can never drift from quantity * price).
TradeSchema.virtual('total').get(function total() {
  return this.quantity * this.price;
});
TradeSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Trade', TradeSchema);
