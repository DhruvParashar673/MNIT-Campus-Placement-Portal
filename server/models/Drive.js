const mongoose = require('mongoose');

const driveSchema = new mongoose.Schema({
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true
    },
    role: {
        type: String,
        required: true
    },
    ctc: {
        type: Number,
        required: true
    },
    minCgpa: {
        type: Number,
        required: true
    },
    allowedBranches: [{
        type: String
    }],
    allowBacklogs: {
        type: Boolean,
        default: false
    },
    diversityHiring: {
        type: Boolean,
        default: false
    },
    deadline: {
        type: Date,
        required: true
    },
    jdUrl: {
        type: String,
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Drive', driveSchema);
