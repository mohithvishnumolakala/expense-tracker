const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const { getBudget, updateBudget } = require('../controllers/budgetController');

const router = express.Router();

router.get('/', requireAuth, getBudget);
router.put('/', requireAuth, updateBudget);

module.exports = router;
