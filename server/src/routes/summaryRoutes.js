const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const { getSummary } = require('../controllers/summaryController');

const router = express.Router();

router.get('/', requireAuth, getSummary);

module.exports = router;
