const express = require('express');
const router = express.Router();
const { createDrive, getDrives, getEligibleDrives, deleteDrive } = require('../controllers/driveController');
const { getDriveApplicants } = require('../controllers/applicationController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, admin, createDrive)
    .get(protect, getDrives);

router.route('/:id')
    .delete(protect, admin, deleteDrive);

router.route('/eligible')
    .get(protect, getEligibleDrives);

router.route('/:driveId/applicants')
    .get(protect, admin, getDriveApplicants);

module.exports = router;
