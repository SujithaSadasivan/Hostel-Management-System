// routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');

// Admin Registration Route
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate email domain
    const allowedDomains = ['@admin.university.edu', '@staff.university.edu', '@warden.university.edu', '@admin.mcet.edu'];
    const isValidAdminEmail = allowedDomains.some(domain => email.toLowerCase().endsWith(domain));
    
    if (!isValidAdminEmail) {
      return res.status(400).json({
        success: false,
        message: 'Invalid admin email domain. Use @admin.*, @staff.*, or @warden.*'
      });
    }

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: email.toLowerCase() });
    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: 'Admin with this email already exists'
      });
    }

    // Create new admin
    const newAdmin = new Admin({
      email: email.toLowerCase(),
      password, // Will be hashed by pre-save middleware
      role: email.includes('super') ? 'super_admin' : 
            email.includes('warden') ? 'warden' : 'staff',
      status: 'pending' // Needs approval from super admin
    });

    // Save to database
    await newAdmin.save();

    // Remove password from response
    const adminResponse = newAdmin.toObject();
    delete adminResponse.password;

    res.status(201).json({
      success: true,
      message: 'Admin registration successful! Account pending approval.',
      data: adminResponse
    });

  } catch (error) {
    console.error('Admin registration error:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Admin with this email already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error during admin registration'
    });
  }
});

// Admin Login Route
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find admin by email
    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid admin credentials'
      });
    }

    // Check if account is active
    if (admin.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Account is not active. Please contact super admin.'
      });
    }

    // Compare password
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid admin credentials'
      });
    }

    // Update last login
    admin.lastLogin = Date.now();
    await admin.save();

    // Remove password from response
    const adminResponse = admin.toObject();
    delete adminResponse.password;

    res.status(200).json({
      success: true,
      message: 'Admin login successful',
      data: adminResponse
    });

  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

module.exports = router;