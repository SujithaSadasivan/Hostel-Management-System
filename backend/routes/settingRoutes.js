const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Get settings
router.get('/', async (req, res) => {
  try {
    let settings = await Settings.findOne();
    
    if (!settings) {
      // Create default settings if none exist
      settings = new Settings({
        emailNotifications: true,
        pushNotifications: false,
        autoApproveLeaves: false,
        maintenanceMode: false,
        twoFactorAuth: true,
      });
      await settings.save();
    }
    
    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update settings
router.put('/', async (req, res) => {
  try {
    const updates = req.body;
    
    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = new Settings(updates);
    } else {
      Object.keys(updates).forEach(key => {
        settings[key] = updates[key];
      });
    }
    
    await settings.save();
    res.json({ success: true, settings, message: 'Settings updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Reset settings to default
router.post('/reset', async (req, res) => {
  try {
    let settings = await Settings.findOne();
    
    if (settings) {
      settings.emailNotifications = true;
      settings.pushNotifications = false;
      settings.autoApproveLeaves = false;
      settings.maintenanceMode = false;
      settings.twoFactorAuth = true;
    } else {
      settings = new Settings({
        emailNotifications: true,
        pushNotifications: false,
        autoApproveLeaves: false,
        maintenanceMode: false,
        twoFactorAuth: true,
      });
    }
    
    await settings.save();
    res.json({ success: true, settings, message: 'Settings reset to default' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;