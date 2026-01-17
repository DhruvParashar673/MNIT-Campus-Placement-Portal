const Company = require('../models/Company');

// @desc    Create a new company
// @route   POST /api/companies
// @access  Private/Admin
exports.createCompany = async (req, res) => {
    try {
        const { name, logo, description } = req.body;
        const company = await Company.create({ name, logo, description });
        res.status(201).json(company);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get all companies
// @route   GET /api/companies
// @access  Private/Admin
exports.getCompanies = async (req, res) => {
    try {
        const companies = await Company.find({});
        res.json(companies);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
