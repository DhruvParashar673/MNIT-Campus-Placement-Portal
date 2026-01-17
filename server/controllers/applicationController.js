const Application = require('../models/Application');
const Drive = require('../models/Drive');

// @desc    Apply for a drive
// @route   POST /api/applications/:driveId
// @access  Private (Student)
exports.applyToDrive = async (req, res) => {
    try {
        const driveId = req.params.driveId;
        const student = req.user;
        const drive = await Drive.findById(driveId);

        if (!drive) {
            return res.status(404).json({ message: 'Drive not found' });
        }

        // 1. Check if already applied
        const existingApplication = await Application.findOne({
            drive: driveId,
            student: student._id
        });

        if (existingApplication) {
            return res.status(400).json({ message: 'Already applied to this drive' });
        }

        // 2. Eligibility Checks
        if (!drive.allowedBranches.includes(student.branch)) {
            return res.status(400).json({ message: 'Not eligible: Branch not allowed' });
        }
        if (student.cgpa < drive.minCgpa) {
            return res.status(400).json({ message: 'Not eligible: CGPA criteria not met' });
        }
        if (!drive.allowBacklogs && student.backlogs > 0) {
            return res.status(400).json({ message: 'Not eligible: Active backlogs' });
        }
        if (drive.diversityHiring && student.gender !== 'Female') {
            return res.status(400).json({ message: 'Not eligible: Diversity hiring only' });
        }
        if (new Date() > new Date(drive.deadline)) {
            return res.status(400).json({ message: 'Deadline exceeded' });
        }

        // Create Application
        const application = await Application.create({
            drive: driveId,
            student: student._id,
            status: 'applied'
        });

        res.status(201).json(application);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get my applications
// @route   GET /api/applications/my
// @access  Private (Student)
exports.getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({ student: req.user._id })
            .populate('drive')
            .populate({
                path: 'drive',
                populate: { path: 'company' }
            })
            .sort({ createdAt: -1 });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get applicants for a specific drive
// @route   GET /api/drives/:driveId/applicants
// @access  Private (Admin)
exports.getDriveApplicants = async (req, res) => {
    try {
        const applications = await Application.find({ drive: req.params.driveId })
            .populate('student', '-password') // Exclude password
            .sort({ createdAt: -1 });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const Notification = require('../models/Notification');

// @desc    Update application status
// @route   PATCH /api/applications/:id/status
// @access  Private (Admin)
exports.updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!['shortlisted', 'rejected', 'applied'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const application = await Application.findById(req.params.id).populate('drive');

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        application.status = status;
        await application.save();

        // Notify Student
        await Notification.create({
            user: application.student,
            title: 'Application Status Update',
            message: `Your application for ${application.drive.role} has been ${status}.`
        });

        // Push Notification
        const { sendPushNotification } = require('../config/firebase');
        const studentUser = await require('../models/User').findById(application.student);
        if (studentUser && studentUser.fcmToken) {
            await sendPushNotification(
                [studentUser.fcmToken],
                'Application Status Update',
                `Your application for ${application.drive.role} has been ${status}.`
            );
        }

        res.json(application);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
