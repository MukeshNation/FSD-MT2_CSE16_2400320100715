const Cart = require('../models/Cart');
const Product = require('../models/Product');
const mongoose = require('mongoose');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ userId });
  if (!cart) cart = await Cart.create({ userId, items: [] });
  return cart;
}

// POST /api/cart/add   { userId, productId, quantity }
exports.addToCart = async (req, res, next) => {
  try {
    const { userId, productId, quantity = 1 } = req.body;

    if (!userId || !String(userId).trim()) {
      return res.status(400).json({ success: false, message: 'userId is required' });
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

    const cart = await getOrCreateCart(userId);
    const existing = cart.items.find((i) => i.product.toString() === productId);
    const totalWanted = (existing ? existing.quantity : 0) + qty;

    if (totalWanted > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} unit(s) of ${product.productName} available in stock`
      });
    }

    if (existing) existing.quantity = totalWanted;
    else cart.items.push({ product: productId, quantity: qty });

    cart.updatedAt = new Date();
    await cart.save();
    await cart.populate('items.product');

    return res.status(200).json({ success: true, message: 'Item added to cart', data: cart });
  } catch (err) {
    next(err);
  }
};

// GET /api/cart/:userId
exports.getCart = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const cart = await Cart.findOne({ userId }).populate('items.product');

    if (!cart) {
      return res.status(200).json({ success: true, data: { userId, items: [], totalAmount: 0 } });
    }

    const totalAmount = cart.items.reduce(
      (sum, i) => sum + (i.product ? i.product.price * i.quantity : 0),
      0
    );

    return res.status(200).json({
      success: true,
      data: {
        userId: cart.userId,
        items: cart.items,
        totalAmount: Number(totalAmount.toFixed(2))
      }
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/cart/update   { userId, productId, quantity }
exports.updateCartItem = async (req, res, next) => {
  try {
    const { userId, productId, quantity } = req.body;

    if (!userId) return res.status(400).json({ success: false, message: 'userId is required' });
    if (!productId || !isValidId(productId)) {
      return res.status(400).json({ success: false, message: 'Valid productId is required' });
    }
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }

    const cart = await Cart.findOne({ userId });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) return res.status(404).json({ success: false, message: 'Product is not in the cart' });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    if (qty > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} unit(s) of ${product.productName} available in stock`
      });
    }

    item.quantity = qty;
    cart.updatedAt = new Date();
    await cart.save();
    await cart.populate('items.product');

    return res.status(200).json({ success: true, message: 'Cart updated', data: cart });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/cart/remove/:userId/:productId
exports.removeCartItem = async (req, res, next) => {
  try {
    const { userId, productId } = req.params;
    if (!isValidId(productId)) {
      return res.status(400).json({ success: false, message: 'Invalid product id' });
    }

    const cart = await Cart.findOne({ userId });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    const before = cart.items.length;
    cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    if (cart.items.length === before) {
      return res.status(404).json({ success: false, message: 'Product is not in the cart' });
    }

    cart.updatedAt = new Date();
    await cart.save();
    await cart.populate('items.product');

    return res.status(200).json({ success: true, message: 'Item removed from cart', data: cart });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/cart/clear/:userId
exports.clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.params.userId });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    cart.items = [];
    cart.updatedAt = new Date();
    await cart.save();

    return res.status(200).json({ success: true, message: 'Cart cleared', data: cart });
  } catch (err) {
    next(err);
  }
};
