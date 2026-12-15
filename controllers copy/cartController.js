const Cart = require('../models/Cart');
const Product = require('../models/Product');
const mongoose = require('mongoose');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /api/cart   { userName, productId, quantity }
exports.addToCart = async (req, res, next) => {
  try {
    const { userName, productId, quantity = 1 } = req.body;

    if (!userName || !String(userName).trim()) {
      return res.status(400).json({ success: false, message: 'userName is required' });
    }
    if (!productId || !isValidId(productId)) {
      return res.status(400).json({ success: false, message: 'Valid productId is required' });
    }
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const existing = await Cart.findOne({ userName: userName.trim(), productId });
    const totalWanted = (existing ? existing.quantity : 0) + qty;

    if (totalWanted > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} unit(s) of ${product.productName} available in stock`
      });
    }

    let item;
    let statusCode;
    if (existing) {
      existing.quantity = totalWanted;
      item = await existing.save();
      statusCode = 200;
    } else {
      item = await Cart.create({ userName: userName.trim(), productId, quantity: qty });
      statusCode = 201;
    }

    await item.populate('productId');
    return res.status(statusCode).json({
      success: true,
      message: existing ? 'Quantity updated in cart' : 'Product added to cart',
      data: item
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/cart/:userName
exports.getCart = async (req, res, next) => {
  try {
    const { userName } = req.params;
    const items = await Cart.find({ userName }).populate('productId').sort({ addedAt: -1 });

    const totalAmount = items.reduce(
      (sum, i) => sum + (i.productId ? i.productId.price * i.quantity : 0),
      0
    );

    return res.status(200).json({
      success: true,
      data: {
        userName,
        items,
        totalAmount: Number(totalAmount.toFixed(2))
      }
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/cart/:id   { quantity }
exports.updateCartItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid cart id' });
    }

    const qty = Number(req.body.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }

    const item = await Cart.findById(id).populate('productId');
    if (!item) return res.status(404).json({ success: false, message: 'Cart item not found' });

    if (item.productId && qty > item.productId.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${item.productId.stock} unit(s) available in stock`
      });
    }

    item.quantity = qty;
    await item.save();

    return res.status(200).json({ success: true, message: 'Quantity updated', data: item });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/cart/:id
exports.removeCartItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid cart id' });
    }

    const item = await Cart.findByIdAndDelete(id);
    if (!item) return res.status(404).json({ success: false, message: 'Cart item not found' });

    return res.status(204).send();
  } catch (err) {
    next(err);
  }
};
