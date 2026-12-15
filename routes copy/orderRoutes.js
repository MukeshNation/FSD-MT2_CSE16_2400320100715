const express = require('express');
const router = express.Router();
const c = require('../controllers/orderController');

router.post('/place', c.placeOrder);
router.get('/', c.getAllOrders);
router.get('/id/:id', c.getOrderById);
router.get('/:userName', c.getUserOrders);
router.put('/:id/status', c.updateOrderStatus);
router.delete('/:id', c.deleteOrder);

module.exports = router;
