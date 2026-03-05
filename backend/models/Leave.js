// backend/models/Leave.js
const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  studentEmail: { type: String, required: true },
  
  // Leave details
  fromDate: { type: Date, required: true },
  toDate: { type: Date, required: true },
  reason: { type: String, required: true },
  destination: { type: String, required: true },
  emergencyContact: { type: String, required: true },
  modeOfTravel: { type: String, required: true },
  
  // Parent approval
  parentApproval: {
    approver: { type: String, enum: ['mother', 'father'], required: true },
    parentName: { type: String, required: true },
    parentEmail: { type: String, required: true },
    parentPhone: { type: String },
    status: { 
      type: String, 
      enum: ['pending', 'approved', 'rejected', 'expired'],
      default: 'pending'
    },
    approvalId: { type: String, unique: true },
    approvedAt: Date,
    rejectedAt: Date,
    sentAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) } // 24 hours
  },
  
  // Warden approval
  wardenApproval: {
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    approvedBy: String,
    approvedAt: Date,
    comments: String
  },
  
  // Application status
  applicationStatus: { 
    type: String, 
    enum: ['draft', 'pending_parent', 'parent_approved', 'parent_rejected', 'pending_warden', 'approved', 'rejected', 'cancelled'],
    default: 'draft'
  },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Leave', leaveSchema);