const express = require('express');
const router = express.Router();
const c = require('../controllers/cartController');

router.post('/add', c.addToCart);
router.put('/update', c.updateCartItem);
router.delete('/remove/:userId/:productId', c.removeCartItem);
router.delete('/clear/:userId', c.clearCart);
router.get('/:userId', c.getCart);

module.exports = router;
