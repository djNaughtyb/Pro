const express = require('express');
const router = express.Router();
const { createSubscription, handleWebhook } = require('./controller');

router.post('/create-subscription', createSubscription);
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);

module.exports = router;
