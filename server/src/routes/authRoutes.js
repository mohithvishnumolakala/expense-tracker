const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const { register, login, me, updateCurrency } = require('../controllers/authController');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuth, me);
router.put('/me/currency', requireAuth, updateCurrency);

module.exports = router;
