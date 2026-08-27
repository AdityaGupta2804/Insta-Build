const express = require('express');
const router = express.Router();
const triggerBuild = require('../controllers/triggerController');
const authMiddleware = require('../middleware/authmiddleware');

router.post('/trigger', authMiddleware, triggerBuild);

module.exports = router;
