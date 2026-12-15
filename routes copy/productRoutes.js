const express = require('express');
const router = express.Router();
const c = require('../controllers/productController');

router.post('/', c.createProduct);
router.get('/', c.getProducts);
router.get('/:id', c.getProductById);
router.put('/:id', c.updateProduct);
router.delete('/:id', c.deleteProduct);

module.exports = router;
