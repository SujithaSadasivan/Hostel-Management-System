// models/User.js - UPDATED VERSION
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // ============= PERSONAL INFO =============
  name: { 
    type: String, 
    required: [true, 'Name is required'],
    trim: true 
  },
  email: { 
    type: String, 
    required: [true, 'Email is required'], 
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: { 
    type: String, 
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  phone: {
    type: String,
    trim: true,
    match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number']
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    lowercase: true
  },
  dateOfBirth: Date,
  
  // ============= ACADEMIC INFO =============
  course: String,
  year: {
    type: String,
    enum: ['First', 'Second', 'Third', 'Fourth', 'Fifth', null]
  },
  department: String,
  rollNumber: {
    type: String,
    unique: true,
    sparse: true // Allows multiple nulls but unique values
  },
  
  // ============= ROLE & PERMISSIONS =============
  role: { 
    type: String, 
    enum: ['student', 'admin', 'staff', 'warden'], 
    default: 'student',
    required: true
  },
  adminType: {
    type: String,
    enum: ['super_admin', 'hostel_admin', 'staff', 'warden', null],
    default: null
  },
  status: { 
    type: String, 
    enum: ['pending', 'active', 'suspended', 'inactive'],
    default: 'pending' 
  },
  permissions: {
    type: [String],
    default: []
  },
  
  // ============= EVENTS INTEGRATION =============
  // ADDED THIS FIELD FOR EVENT REGISTRATION
  registeredEvents: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Event' 
  }],
  
  // ============= HOSTEL INFO (if applicable) =============
  hostelName: String,
  roomNumber: String,
  hostelWing: String,
  
  // ============= TIMESTAMPS & TRACKING =============
  lastLogin: Date,
  lastActive: Date,
  loginCount: {
    type: Number,
    default: 0
  },
  profileImage: {
    type: String,
    default: ''
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  
  // ============= SYSTEM FIELDS =============
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

// ============= MIDDLEWARE =============

// Hash password before saving - FOR ALL USERS (students & admins)
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();
  
  try {
    // Generate salt
    const salt = await bcrypt.genSalt(10);
    // Hash password
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Update timestamps on save
userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Auto-generate roll number for students if not provided
  if (this.role === 'student' && !this.rollNumber && this.department && this.year) {
    const yearCode = new Date().getFullYear().toString().slice(-2);
    const deptCode = this.department.slice(0, 3).toUpperCase();
    const randomNum = Math.floor(100 + Math.random() * 900); // 3-digit random
    this.rollNumber = `${yearCode}${deptCode}${randomNum}`;
  }
  
  next();
});

// Update lastActive timestamp on every query that updates user
userSchema.pre(['updateOne', 'findOneAndUpdate', 'updateMany'], function(next) {
  this.set({ updatedAt: Date.now() });
  next();
});

// ============= INSTANCE METHODS =============

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to get user's full profile (excluding sensitive data)
userSchema.methods.getProfile = function() {
  const userObject = this.toObject();
  
  // Remove sensitive fields
  delete userObject.password;
  delete userObject.verificationToken;
  delete userObject.resetPasswordToken;
  delete userObject.resetPasswordExpires;
  delete userObject.__v;
  
  return userObject;
};

// Method to check if user has permission
userSchema.methods.hasPermission = function(permission) {
  if (this.role === 'admin' && this.adminType === 'super_admin') {
    return true; // Super admin has all permissions
  }
  return this.permissions.includes(permission);
};

// Method to check if user is registered for an event
userSchema.methods.isRegisteredForEvent = function(eventId) {
  return this.registeredEvents.some(event => 
    event._id ? event._id.toString() === eventId.toString() : event.toString() === eventId.toString()
  );
};

// Method to register for an event
userSchema.methods.registerForEvent = async function(eventId) {
  if (!this.isRegisteredForEvent(eventId)) {
    this.registeredEvents.push(eventId);
    await this.save();
    return true;
  }
  return false;
};

// Method to unregister from an event
userSchema.methods.unregisterFromEvent = async function(eventId) {
  const index = this.registeredEvents.findIndex(event => 
    event._id ? event._id.toString() === eventId.toString() : event.toString() === eventId.toString()
  );
  
  if (index > -1) {
    this.registeredEvents.splice(index, 1);
    await this.save();
    return true;
  }
  return false;
};

// ============= STATIC METHODS =============

// Find user by email (case-insensitive)
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: new RegExp('^' + email + '$', 'i') });
};

// Find all admins
userSchema.statics.findAdmins = function() {
  return this.find({ role: { $in: ['admin', 'staff', 'warden'] } });
};

// Find all students
userSchema.statics.findStudents = function() {
  return this.find({ role: 'student' });
};

// Find users registered for a specific event
userSchema.statics.findByEvent = function(eventId) {
  return this.find({ registeredEvents: eventId })
    .select('name email rollNumber department course phone')
    .sort({ name: 1 });
};

// ============= VIRTUAL FIELDS =============

// Virtual for user's age
userSchema.virtual('age').get(function() {
  if (!this.dateOfBirth) return null;
  const today = new Date();
  const birthDate = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
});

// Virtual for full academic info
userSchema.virtual('academicInfo').get(function() {
  if (this.role !== 'student') return null;
  return `${this.course || ''} ${this.year || ''} Year - ${this.department || ''}`.trim();
});

// ============= INDEXES =============
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ rollNumber: 1 }, { unique: true, sparse: true });
userSchema.index({ role: 1, status: 1 });
userSchema.index({ registeredEvents: 1 });
userSchema.index({ department: 1, year: 1 });
userSchema.index({ 'registeredEvents': 1, 'role': 1 });

module.exports = mongoose.model('User', userSchema);