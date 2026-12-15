const express = require('express');
const router = express.Router();
const c = require('../controllers/cartController');

router.post('/', c.addToCart);
router.get('/:userName', c.getCart);
router.put('/:id', c.updateCartItem);
router.delete('/:id', c.removeCartItem);

module.exports = router;
