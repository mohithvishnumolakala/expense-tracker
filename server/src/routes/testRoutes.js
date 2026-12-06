const express = require('express');
const { reset } = require('../controllers/testController');

const router = express.Router();

router.post('/reset', reset);

module.exports = router;
