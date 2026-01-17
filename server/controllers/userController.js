const User = require('../models/User');

// @desc    Update FCM Token
// @route   PATCH /api/users/fcm-token
// @access  Private
exports.updateFcmToken = async (req, res) => {
    try {
        const { fcmToken } = req.body;

        if (!fcmToken) {
            return res.status(400).json({ message: 'No token provided' });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.fcmToken = fcmToken;
        await user.save();

        res.json({ message: 'FCM Token updated' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
