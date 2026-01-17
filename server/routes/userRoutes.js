const express = require('express');
const router = express.Router();
const { updateFcmToken } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.patch('/fcm-token', protect, updateFcmToken);

module.exports = router;
