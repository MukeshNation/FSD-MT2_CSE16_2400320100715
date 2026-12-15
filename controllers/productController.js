const Product = require('../models/Product');
const mongoose = require('mongoose');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /api/products
exports.createProduct = async (req, res, next) => {
  try {
    const { productName, category, price, stock, description } = req.body;

    if (!productName || !String(productName).trim()) {
      return res.status(400).json({ success: false, message: 'Product name is required' });
    }
    if (!category || !String(category).trim()) {
      return res.status(400).json({ success: false, message: 'Category is required' });
    }
    if (price === undefined || price === null || price === '') {
      return res.status(400).json({ success: false, message: 'Price is required' });
    }
    if (Number(price) <= 0) {
      return res.status(400).json({ success: false, message: 'Price must be greater than zero' });
    }
    if (stock === undefined || stock === null || stock === '') {
      return res.status(400).json({ success: false, message: 'Stock is required' });
    }
    if (Number(stock) < 0) {
      return res.status(400).json({ success: false, message: 'Stock cannot be negative' });
    }

    const product = await Product.create({ productName, category, price, stock, description });
    return res.status(201).json({ success: true, message: 'Product created', data: product });
  } catch (err) {
    next(err);
  }
};

// GET /api/products
exports.getProducts = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) filter.productName = { $regex: req.query.search, $options: 'i' };

    const products = await Product.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: products.length, data: products });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/:id
exports.getProductById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid product id' });
    }
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    return res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// PUT /api/products/:id
exports.updateProduct = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid product id' });
    }
    const { productName, category, price, stock, description } = req.body;

    if (price !== undefined && Number(price) <= 0) {
      return res.status(400).json({ success: false, message: 'Price must be greater than zero' });
    }
    if (stock !== undefined && Number(stock) < 0) {
      return res.status(400).json({ success: false, message: 'Stock cannot be negative' });
    }
    if (productName !== undefined && !String(productName).trim()) {
      return res.status(400).json({ success: false, message: 'Product name cannot be empty' });
    }
    if (category !== undefined && !String(category).trim()) {
      return res.status(400).json({ success: false, message: 'Category cannot be empty' });
    }

    const updates = {};
    if (productName !== undefined) updates.productName = productName;
    if (category !== undefined) updates.category = category;
    if (price !== undefined) updates.price = price;
    if (stock !== undefined) updates.stock = stock;
    if (description !== undefined) updates.description = description;

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    return res.status(200).json({ success: true, message: 'Product updated', data: product });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/products/:id
exports.deleteProduct = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid product id' });
    }
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
};
