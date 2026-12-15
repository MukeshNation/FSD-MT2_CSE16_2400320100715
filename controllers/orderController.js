const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const mongoose = require('mongoose');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /api/orders/place   { userId }
exports.placeOrder = async (req, res, next) => {
  try {
    const { userId } = req.body;
    if (!userId || !String(userId).trim()) {
      return res.status(400).json({ success: false, message: 'userId is required' });
    }

    const cart = await Cart.findOne({ userId }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    for (const item of cart.items) {
      if (!item.product) {
        return res.status(400).json({ success: false, message: 'A product in the cart no longer exists' });
      }
      if (item.quantity > item.product.stock) {
        return res.status(400).json({
          success: false,
          message: `Not enough stock for ${item.product.productName}`
        });
      }
    }

    const items = cart.items.map((i) => ({
      product: i.product._id,
      productName: i.product.productName,
      price: i.product.price,
      quantity: i.quantity
    }));

    const totalAmount = Number(items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2));

    const order = await Order.create({ userId, items, totalAmount });

    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
    }
    cart.items = [];
    cart.updatedAt = new Date();
    await cart.save();

    return res.status(201).json({ success: true, message: 'Order placed', data: order });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/:userId
exports.getUserOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders
exports.getAllOrders = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = String(req.query.status).toUpperCase();
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/id/:id
exports.getOrderById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order id' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    return res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

// PUT /api/orders/:id/status   { status }
exports.updateOrderStatus = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order id' });
    }
    const allowed = ['PLACED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    const status = String(req.body.status || '').toUpperCase();

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${allowed.join(', ')}`
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (order.status === 'CANCELLED') {
      return res.status(400).json({ success: false, message: 'A cancelled order cannot be updated' });
    }
    if (order.status === 'DELIVERED' && status !== 'DELIVERED') {
      return res.status(400).json({ success: false, message: 'A delivered order cannot be changed' });
    }

    if (status === 'CANCELLED') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
      }
    }

    order.status = status;
    await order.save();

    return res.status(200).json({ success: true, message: 'Order status updated', data: order });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/orders/:id
exports.deleteOrder = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order id' });
    }
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
};
