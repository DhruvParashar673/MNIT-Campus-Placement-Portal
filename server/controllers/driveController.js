const Drive = require('../models/Drive');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Create a new placement drive
// @route   POST /api/drives
// @access  Private/Admin
exports.createDrive = async (req, res) => {
    try {
        const { minCgpa, ctc, deadline, role } = req.body;

        // Validation
        if (minCgpa < 0 || minCgpa > 10) {
            return res.status(400).json({ message: 'CGPA must be between 0 and 10' });
        }
        if (ctc <= 0) {
            return res.status(400).json({ message: 'CTC must be greater than 0' });
        }
        if (new Date(deadline) <= new Date()) {
            return res.status(400).json({ message: 'Deadline must be a future date' });
        }

        const drive = await Drive.create(req.body);
        const populatedDrive = await Drive.findById(drive._id).populate('company', 'name logo');

        // Notify Eligible Students
        const query = {
            role: 'student',
            branch: { $in: drive.allowedBranches },
            cgpa: { $gte: drive.minCgpa }
        };

        if (!drive.allowBacklogs) {
            query.backlogs = 0;
        }

        if (drive.diversityHiring) {
            query.gender = 'Female';
        }

        const eligibleStudents = await User.find(query);

        const notifications = eligibleStudents.map(student => ({
            user: student._id,
            title: 'New Placement Drive',
            message: `${populatedDrive.company.name} is hiring for ${drive.role}. Check if you are eligible!`
        }));

        if (notifications.length > 0) {
            await Notification.insertMany(notifications);

            // Push Notification
            try {
                const { sendPushNotification } = require('../config/firebase');
                const fcmTokens = eligibleStudents.map(s => s.fcmToken).filter(token => token);
                await sendPushNotification(
                    fcmTokens,
                    'New Placement Drive',
                    `${populatedDrive.company.name} is hiring for ${drive.role}.`
                );
            } catch (e) {
                console.error('Push Notification Error:', e);
            }
        }

        res.status(201).json(populatedDrive);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get all drives
// @route   GET /api/drives
// @access  Private (Admin & Student)
exports.getDrives = async (req, res) => {
    try {
        const drives = await Drive.find({}).populate('company', 'name logo').sort({ createdAt: -1 });
        res.json(drives);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get eligible drives for logged in student
// @route   GET /api/drives/eligible
// @access  Private (Student)
exports.getEligibleDrives = async (req, res) => {
    try {
        const student = req.user;
        const drives = await Drive.find({
            deadline: { $ne: null }
        }).populate('company', 'name logo').sort({ createdAt: -1 });

        const eligibleDrives = drives.filter(drive => {
            // 1. Branch Check
            if (!drive.allowedBranches.includes(student.branch)) return false;

            // 2. CGPA Check
            if (student.cgpa < drive.minCgpa) return false;

            // 3. Backlog Check
            if (!drive.allowBacklogs && student.backlogs > 0) return false;

            // 4. Diversity Check
            if (drive.diversityHiring && student.gender !== 'Female') return false;

            // 5. Deadline Check - We allow returning it, to show as expired
            // if (new Date() > new Date(drive.deadline)) return false;

            return true;
        });

        res.json(eligibleDrives);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a drive
// @route   DELETE /api/drives/:id
// @access  Private/Admin
exports.deleteDrive = async (req, res) => {
    try {
        const drive = await Drive.findById(req.params.id);

        if (!drive) {
            return res.status(404).json({ message: 'Drive not found' });
        }

        // Check for existing applications
        const Application = require('../models/Application');
        const applicationCount = await Application.countDocuments({ drive: req.params.id });

        if (applicationCount > 0) {
            return res.status(400).json({ message: 'Cannot delete drive with existing applications' });
        }

        await drive.deleteOne();
        res.json({ message: 'Drive removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
