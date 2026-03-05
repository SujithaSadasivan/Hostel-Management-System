// models/Admin.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true,
    trim: true
  },
  password: { type: String, required: true },
  name: { 
    type: String, 
    default: function() {
      // Auto-generate name from email (admin@university.edu → "Admin")
      if (this.email) {
        const username = this.email.split('@')[0];
        return username.charAt(0).toUpperCase() + username.slice(1);
      }
      return 'Admin User';
    }
  },
  role: { 
    type: String, 
    enum: ['super_admin', 'hostel_admin', 'staff', 'warden'],
    default: 'staff'
  },
  status: { 
    type: String, 
    enum: ['pending', 'active', 'inactive'],
    default: 'pending' // New admins need approval
  },
  permissions: {
    type: [String],
    default: ['view_dashboard', 'view_reports']
  },
  createdAt: { type: Date, default: Date.now },
  lastLogin: Date
});

// Hash password before saving
adminSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
adminSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Admin', adminSchema);