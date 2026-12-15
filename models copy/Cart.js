const mongoose = require('mongoose');

// One document per cart line, exactly as the assessment sheet describes it:
// userName (String), productId (ObjectId reference to Product),
// quantity (Number), addedAt (Date)
const cartSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: [true, 'userName is required'],
      trim: true
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'productId is required']
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1']
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  },
  { versionKey: false }
);

// one line per user + product
cartSchema.index({ userName: 1, productId: 1 }, { unique: true });

module.exports = mongoose.model('Cart', cartSchema);
