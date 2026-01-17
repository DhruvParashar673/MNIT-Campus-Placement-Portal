const express = require('express');
const router = express.Router();
const {
    applyToDrive,
    getMyApplications,
    updateApplicationStatus
} = require('../controllers/applicationController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/:driveId', protect, applyToDrive);
router.get('/my', protect, getMyApplications);
router.patch('/:id/status', protect, admin, updateApplicationStatus);

module.exports = router;
